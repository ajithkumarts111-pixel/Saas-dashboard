"use client"

import * as React from "react"
import { Calendar, User, GripVertical } from "lucide-react"
import {
  DndContext,
  DragOverlay,
  closestCorners,
  KeyboardSensor,
  PointerSensor,
  useSensor,
  useSensors,
  type DragStartEvent,
  type DragEndEvent,
  type DragOverEvent,
} from "@dnd-kit/core"
import {
  arrayMove,
  SortableContext,
  sortableKeyboardCoordinates,
  useSortable,
  verticalListSortingStrategy,
} from "@dnd-kit/sortable"
import { CSS } from "@dnd-kit/utilities"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Progress } from "@/components/ui/progress"
import { projects, type Project } from "@/lib/mock-data"
import { cn } from "@/lib/utils"

type ColumnId = "inProgress" | "review" | "completed"

const columnConfig = {
  inProgress: {
    title: "In Progress",
    color: "bg-blue-500",
  },
  review: {
    title: "Review",
    color: "bg-amber-500",
  },
  completed: {
    title: "Completed",
    color: "bg-emerald-500",
  },
}

function formatDate(dateString: string) {
  return new Date(dateString).toLocaleDateString("en-IN", {
    day: "numeric",
    month: "short",
  })
}

export default function ProjectsPage() {
  const [columns, setColumns] = React.useState<Record<ColumnId, Project[]>>({
    inProgress: projects.inProgress,
    review: projects.review,
    completed: projects.completed,
  })
  const [activeId, setActiveId] = React.useState<string | null>(null)
  const [activeProject, setActiveProject] = React.useState<Project | null>(null)

  const sensors = useSensors(
    useSensor(PointerSensor, {
      activationConstraint: {
        distance: 8,
      },
    }),
    useSensor(KeyboardSensor, {
      coordinateGetter: sortableKeyboardCoordinates,
    })
  )

  const findColumn = (id: string): ColumnId | null => {
    if (id in columns) return id as ColumnId
    for (const [columnId, items] of Object.entries(columns)) {
      if (items.some((item) => item.id === id)) {
        return columnId as ColumnId
      }
    }
    return null
  }

  const handleDragStart = (event: DragStartEvent) => {
    const { active } = event
    const id = active.id as string
    setActiveId(id)

    const column = findColumn(id)
    if (column) {
      const project = columns[column].find((p) => p.id === id)
      setActiveProject(project || null)
    }
  }

  const handleDragOver = (event: DragOverEvent) => {
    const { active, over } = event
    if (!over) return

    const activeId = active.id as string
    const overId = over.id as string

    const activeColumn = findColumn(activeId)
    const overColumn = findColumn(overId)

    if (!activeColumn || !overColumn || activeColumn === overColumn) return

    setColumns((prev) => {
      const activeItems = [...prev[activeColumn]]
      const overItems = [...prev[overColumn]]

      const activeIndex = activeItems.findIndex((item) => item.id === activeId)
      const overIndex = overItems.findIndex((item) => item.id === overId)

      const [removed] = activeItems.splice(activeIndex, 1)
      const insertIndex = overIndex >= 0 ? overIndex : overItems.length
      overItems.splice(insertIndex, 0, removed)

      return {
        ...prev,
        [activeColumn]: activeItems,
        [overColumn]: overItems,
      }
    })
  }

  const handleDragEnd = (event: DragEndEvent) => {
    const { active, over } = event
    setActiveId(null)
    setActiveProject(null)

    if (!over) return

    const activeId = active.id as string
    const overId = over.id as string

    const activeColumn = findColumn(activeId)
    const overColumn = findColumn(overId)

    if (!activeColumn || !overColumn) return

    if (activeColumn === overColumn) {
      const items = columns[activeColumn]
      const oldIndex = items.findIndex((item) => item.id === activeId)
      const newIndex = items.findIndex((item) => item.id === overId)

      if (oldIndex !== newIndex) {
        setColumns((prev) => ({
          ...prev,
          [activeColumn]: arrayMove(prev[activeColumn], oldIndex, newIndex),
        }))
      }
    }
  }

  return (
    <div className="flex flex-col gap-6 p-4 pt-16 lg:p-8 lg:pt-8">
      <div>
        <h1 className="text-2xl font-bold tracking-tight">Projects</h1>
        <p className="text-muted-foreground">
          Track your project progress across different stages.
        </p>
      </div>

      <DndContext
        sensors={sensors}
        collisionDetection={closestCorners}
        onDragStart={handleDragStart}
        onDragOver={handleDragOver}
        onDragEnd={handleDragEnd}
      >
        <div className="grid gap-6 lg:grid-cols-3">
          {(Object.keys(columns) as ColumnId[]).map((columnId) => (
            <KanbanColumn
              key={columnId}
              id={columnId}
              title={columnConfig[columnId].title}
              color={columnConfig[columnId].color}
              projects={columns[columnId]}
            />
          ))}
        </div>

        <DragOverlay>
          {activeProject ? (
            <ProjectCard project={activeProject} isDragging />
          ) : null}
        </DragOverlay>
      </DndContext>
    </div>
  )
}

function KanbanColumn({
  id,
  title,
  color,
  projects,
}: {
  id: ColumnId
  title: string
  color: string
  projects: Project[]
}) {
  return (
    <Card className="flex flex-col bg-muted/30">
      <CardHeader className="pb-3">
        <div className="flex items-center gap-2">
          <div className={cn("h-2.5 w-2.5 rounded-full", color)} />
          <CardTitle className="text-sm font-semibold">{title}</CardTitle>
          <Badge
            variant="secondary"
            className="ml-auto bg-background text-xs font-medium"
          >
            {projects.length}
          </Badge>
        </div>
      </CardHeader>
      <CardContent className="flex-1 space-y-3 pb-4">
        <SortableContext
          id={id}
          items={projects.map((p) => p.id)}
          strategy={verticalListSortingStrategy}
        >
          {projects.map((project) => (
            <SortableProjectCard key={project.id} project={project} />
          ))}
        </SortableContext>
        {projects.length === 0 && (
          <div className="flex h-24 items-center justify-center rounded-lg border-2 border-dashed border-border/50">
            <p className="text-sm text-muted-foreground">No projects</p>
          </div>
        )}
      </CardContent>
    </Card>
  )
}

function SortableProjectCard({ project }: { project: Project }) {
  const {
    attributes,
    listeners,
    setNodeRef,
    transform,
    transition,
    isDragging,
  } = useSortable({ id: project.id })

  const style = {
    transform: CSS.Transform.toString(transform),
    transition,
  }

  return (
    <div
      ref={setNodeRef}
      style={style}
      className={cn(isDragging && "opacity-50")}
    >
      <ProjectCard
        project={project}
        dragHandleProps={{ ...attributes, ...listeners }}
      />
    </div>
  )
}

function ProjectCard({
  project,
  isDragging,
  dragHandleProps,
}: {
  project: Project
  isDragging?: boolean
  dragHandleProps?: React.HTMLAttributes<HTMLButtonElement>
}) {
  return (
    <Card
      className={cn(
        "cursor-default transition-all",
        isDragging ? "shadow-lg ring-2 ring-primary" : "hover:shadow-md"
      )}
    >
      <CardContent className="p-4">
        <div className="flex items-start gap-2">
          {dragHandleProps && (
            <button
              {...dragHandleProps}
              className="mt-0.5 cursor-grab rounded p-0.5 hover:bg-muted active:cursor-grabbing"
            >
              <GripVertical className="h-4 w-4 text-muted-foreground" />
            </button>
          )}
          <div className="flex-1 space-y-3">
            <div>
              <h3 className="font-semibold text-foreground">{project.name}</h3>
              <div className="mt-1 flex items-center gap-1.5 text-sm text-muted-foreground">
                <User className="h-3.5 w-3.5" />
                <span>{project.client}</span>
              </div>
            </div>

            <div className="space-y-1.5">
              <div className="flex items-center justify-between text-xs">
                <span className="text-muted-foreground">Progress</span>
                <span className="font-medium">{project.progress}%</span>
              </div>
              <Progress value={project.progress} className="h-1.5" />
            </div>

            <div className="flex items-center justify-between">
              <div className="flex flex-wrap gap-1">
                {project.techStack.slice(0, 2).map((tech) => (
                  <Badge
                    key={tech}
                    variant="outline"
                    className="bg-primary/5 text-xs font-normal"
                  >
                    {tech}
                  </Badge>
                ))}
                {project.techStack.length > 2 && (
                  <Badge
                    variant="outline"
                    className="bg-primary/5 text-xs font-normal"
                  >
                    +{project.techStack.length - 2}
                  </Badge>
                )}
              </div>
              <div className="flex items-center gap-1 text-xs text-muted-foreground">
                <Calendar className="h-3.5 w-3.5" />
                <span>{formatDate(project.deadline)}</span>
              </div>
            </div>
          </div>
        </div>
      </CardContent>
    </Card>
  )
}
