export type Json =
  | string
  | number
  | boolean
  | null
  | { [key: string]: Json | undefined }
  | Json[];

export type Database = {
  public: {
    Tables: {
      application_tasks: {
        Row: {
          application_id: string;
          created_at: string;
          id: string;
          owner_id: string;
          task_id: string;
          updated_at: string;
        };
        ComputedFields: never;
        Insert: {
          application_id: string;
          created_at?: string;
          id?: string;
          owner_id?: string;
          task_id: string;
          updated_at?: string;
        };
        Update: {
          application_id?: string;
          created_at?: string;
          id?: string;
          owner_id?: string;
          task_id?: string;
          updated_at?: string;
        };
        Relationships: [
          {
            foreignKeyName: "application_tasks_owner_id_application_id_fkey";
            columns: ["owner_id", "application_id"];
            isOneToOne: false;
            referencedRelation: "applications";
            referencedColumns: ["owner_id", "id"];
          },
          {
            foreignKeyName: "application_tasks_owner_id_task_id_fkey";
            columns: ["owner_id", "task_id"];
            isOneToOne: false;
            referencedRelation: "tasks";
            referencedColumns: ["owner_id", "id"];
          },
        ];
      };
      applications: {
        Row: {
          archived_at: string | null;
          contact_id: string | null;
          created_at: string;
          cycle: string;
          deadline: string | null;
          id: string;
          name: string;
          notes: string | null;
          owner_id: string;
          school: string;
          status: string;
          updated_at: string;
        };
        ComputedFields: never;
        Insert: {
          archived_at?: string | null;
          contact_id?: string | null;
          created_at?: string;
          cycle: string;
          deadline?: string | null;
          id?: string;
          name: string;
          notes?: string | null;
          owner_id?: string;
          school: string;
          status?: string;
          updated_at?: string;
        };
        Update: {
          archived_at?: string | null;
          contact_id?: string | null;
          created_at?: string;
          cycle?: string;
          deadline?: string | null;
          id?: string;
          name?: string;
          notes?: string | null;
          owner_id?: string;
          school?: string;
          status?: string;
          updated_at?: string;
        };
        Relationships: [
          {
            foreignKeyName: "applications_owner_id_contact_id_fkey";
            columns: ["owner_id", "contact_id"];
            isOneToOne: false;
            referencedRelation: "contacts";
            referencedColumns: ["owner_id", "id"];
          },
        ];
      };
      attachments: {
        Row: {
          application_id: string | null;
          created_at: string;
          experience_id: string | null;
          id: string;
          mime_type: string;
          name: string;
          object_path: string;
          opportunity_id: string | null;
          owner_id: string;
          project_id: string | null;
          size_bytes: number;
          task_id: string | null;
          updated_at: string;
        };
        ComputedFields: never;
        Insert: {
          application_id?: string | null;
          created_at?: string;
          experience_id?: string | null;
          id?: string;
          mime_type: string;
          name: string;
          object_path: string;
          opportunity_id?: string | null;
          owner_id?: string;
          project_id?: string | null;
          size_bytes: number;
          task_id?: string | null;
          updated_at?: string;
        };
        Update: {
          application_id?: string | null;
          created_at?: string;
          experience_id?: string | null;
          id?: string;
          mime_type?: string;
          name?: string;
          object_path?: string;
          opportunity_id?: string | null;
          owner_id?: string;
          project_id?: string | null;
          size_bytes?: number;
          task_id?: string | null;
          updated_at?: string;
        };
        Relationships: [
          {
            foreignKeyName: "attachments_owner_id_application_id_fkey";
            columns: ["owner_id", "application_id"];
            isOneToOne: false;
            referencedRelation: "applications";
            referencedColumns: ["owner_id", "id"];
          },
          {
            foreignKeyName: "attachments_owner_id_experience_id_fkey";
            columns: ["owner_id", "experience_id"];
            isOneToOne: false;
            referencedRelation: "experiences";
            referencedColumns: ["owner_id", "id"];
          },
          {
            foreignKeyName: "attachments_owner_id_opportunity_id_fkey";
            columns: ["owner_id", "opportunity_id"];
            isOneToOne: false;
            referencedRelation: "opportunities";
            referencedColumns: ["owner_id", "id"];
          },
          {
            foreignKeyName: "attachments_owner_id_project_id_fkey";
            columns: ["owner_id", "project_id"];
            isOneToOne: false;
            referencedRelation: "projects";
            referencedColumns: ["owner_id", "id"];
          },
          {
            foreignKeyName: "attachments_owner_id_task_id_fkey";
            columns: ["owner_id", "task_id"];
            isOneToOne: false;
            referencedRelation: "tasks";
            referencedColumns: ["owner_id", "id"];
          },
        ];
      };
      contacts: {
        Row: {
          contact_type: string;
          created_at: string;
          email: string | null;
          id: string;
          last_contacted: string | null;
          name: string;
          notes: string | null;
          organization: string | null;
          owner_id: string;
          updated_at: string;
        };
        ComputedFields: never;
        Insert: {
          contact_type?: string;
          created_at?: string;
          email?: string | null;
          id?: string;
          last_contacted?: string | null;
          name: string;
          notes?: string | null;
          organization?: string | null;
          owner_id?: string;
          updated_at?: string;
        };
        Update: {
          contact_type?: string;
          created_at?: string;
          email?: string | null;
          id?: string;
          last_contacted?: string | null;
          name?: string;
          notes?: string | null;
          organization?: string | null;
          owner_id?: string;
          updated_at?: string;
        };
        Relationships: [];
      };
      courses: {
        Row: {
          code: string | null;
          created_at: string;
          credits: number;
          grade: string | null;
          id: string;
          name: string;
          notes: string | null;
          owner_id: string;
          status: string;
          term: string;
          updated_at: string;
        };
        ComputedFields: never;
        Insert: {
          code?: string | null;
          created_at?: string;
          credits: number;
          grade?: string | null;
          id?: string;
          name: string;
          notes?: string | null;
          owner_id?: string;
          status?: string;
          term: string;
          updated_at?: string;
        };
        Update: {
          code?: string | null;
          created_at?: string;
          credits?: number;
          grade?: string | null;
          id?: string;
          name?: string;
          notes?: string | null;
          owner_id?: string;
          status?: string;
          term?: string;
          updated_at?: string;
        };
        Relationships: [];
      };
      degree_requirements: {
        Row: {
          created_at: string;
          credits_required: number | null;
          id: string;
          name: string;
          notes: string | null;
          owner_id: string;
          status: string;
          target_date: string | null;
          updated_at: string;
        };
        ComputedFields: never;
        Insert: {
          created_at?: string;
          credits_required?: number | null;
          id?: string;
          name: string;
          notes?: string | null;
          owner_id?: string;
          status?: string;
          target_date?: string | null;
          updated_at?: string;
        };
        Update: {
          created_at?: string;
          credits_required?: number | null;
          id?: string;
          name?: string;
          notes?: string | null;
          owner_id?: string;
          status?: string;
          target_date?: string | null;
          updated_at?: string;
        };
        Relationships: [];
      };
      experience_tasks: {
        Row: {
          created_at: string;
          experience_id: string;
          id: string;
          owner_id: string;
          task_id: string;
          updated_at: string;
        };
        ComputedFields: never;
        Insert: {
          created_at?: string;
          experience_id: string;
          id?: string;
          owner_id?: string;
          task_id: string;
          updated_at?: string;
        };
        Update: {
          created_at?: string;
          experience_id?: string;
          id?: string;
          owner_id?: string;
          task_id?: string;
          updated_at?: string;
        };
        Relationships: [
          {
            foreignKeyName: "experience_tasks_owner_id_experience_id_fkey";
            columns: ["owner_id", "experience_id"];
            isOneToOne: false;
            referencedRelation: "experiences";
            referencedColumns: ["owner_id", "id"];
          },
          {
            foreignKeyName: "experience_tasks_owner_id_task_id_fkey";
            columns: ["owner_id", "task_id"];
            isOneToOne: false;
            referencedRelation: "tasks";
            referencedColumns: ["owner_id", "id"];
          },
        ];
      };
      experiences: {
        Row: {
          archived_at: string | null;
          contact_id: string | null;
          created_at: string;
          end_date: string | null;
          id: string;
          kind: string;
          name: string;
          notes: string | null;
          opportunity_id: string | null;
          organization: string | null;
          owner_id: string;
          start_date: string | null;
          status: string;
          updated_at: string;
        };
        ComputedFields: never;
        Insert: {
          archived_at?: string | null;
          contact_id?: string | null;
          created_at?: string;
          end_date?: string | null;
          id?: string;
          kind: string;
          name: string;
          notes?: string | null;
          opportunity_id?: string | null;
          organization?: string | null;
          owner_id?: string;
          start_date?: string | null;
          status?: string;
          updated_at?: string;
        };
        Update: {
          archived_at?: string | null;
          contact_id?: string | null;
          created_at?: string;
          end_date?: string | null;
          id?: string;
          kind?: string;
          name?: string;
          notes?: string | null;
          opportunity_id?: string | null;
          organization?: string | null;
          owner_id?: string;
          start_date?: string | null;
          status?: string;
          updated_at?: string;
        };
        Relationships: [
          {
            foreignKeyName: "experiences_owner_id_contact_id_fkey";
            columns: ["owner_id", "contact_id"];
            isOneToOne: false;
            referencedRelation: "contacts";
            referencedColumns: ["owner_id", "id"];
          },
          {
            foreignKeyName: "experiences_owner_id_opportunity_id_fkey";
            columns: ["owner_id", "opportunity_id"];
            isOneToOne: false;
            referencedRelation: "opportunities";
            referencedColumns: ["owner_id", "id"];
          },
        ];
      };
      hour_entries: {
        Row: {
          created_at: string;
          entry_date: string;
          experience_id: string;
          id: string;
          minutes: number;
          notes: string | null;
          owner_id: string;
          updated_at: string;
        };
        ComputedFields: never;
        Insert: {
          created_at?: string;
          entry_date: string;
          experience_id: string;
          id?: string;
          minutes: number;
          notes?: string | null;
          owner_id?: string;
          updated_at?: string;
        };
        Update: {
          created_at?: string;
          entry_date?: string;
          experience_id?: string;
          id?: string;
          minutes?: number;
          notes?: string | null;
          owner_id?: string;
          updated_at?: string;
        };
        Relationships: [
          {
            foreignKeyName: "hour_entries_owner_id_experience_id_fkey";
            columns: ["owner_id", "experience_id"];
            isOneToOne: false;
            referencedRelation: "experiences";
            referencedColumns: ["owner_id", "id"];
          },
        ];
      };
      mcat_plans: {
        Row: {
          created_at: string;
          goal_score: number | null;
          id: string;
          name: string;
          notes: string | null;
          owner_id: string;
          target_date: string | null;
          updated_at: string;
        };
        ComputedFields: never;
        Insert: {
          created_at?: string;
          goal_score?: number | null;
          id?: string;
          name: string;
          notes?: string | null;
          owner_id?: string;
          target_date?: string | null;
          updated_at?: string;
        };
        Update: {
          created_at?: string;
          goal_score?: number | null;
          id?: string;
          name?: string;
          notes?: string | null;
          owner_id?: string;
          target_date?: string | null;
          updated_at?: string;
        };
        Relationships: [];
      };
      milestone_tasks: {
        Row: {
          created_at: string;
          id: string;
          milestone_id: string;
          owner_id: string;
          task_id: string;
          updated_at: string;
        };
        ComputedFields: never;
        Insert: {
          created_at?: string;
          id?: string;
          milestone_id: string;
          owner_id?: string;
          task_id: string;
          updated_at?: string;
        };
        Update: {
          created_at?: string;
          id?: string;
          milestone_id?: string;
          owner_id?: string;
          task_id?: string;
          updated_at?: string;
        };
        Relationships: [
          {
            foreignKeyName: "milestone_tasks_owner_id_milestone_id_fkey";
            columns: ["owner_id", "milestone_id"];
            isOneToOne: false;
            referencedRelation: "milestones";
            referencedColumns: ["owner_id", "id"];
          },
          {
            foreignKeyName: "milestone_tasks_owner_id_task_id_fkey";
            columns: ["owner_id", "task_id"];
            isOneToOne: false;
            referencedRelation: "tasks";
            referencedColumns: ["owner_id", "id"];
          },
        ];
      };
      milestones: {
        Row: {
          created_at: string;
          id: string;
          name: string;
          notes: string | null;
          owner_id: string;
          project_id: string | null;
          state: string;
          target_date: string;
          updated_at: string;
        };
        ComputedFields: never;
        Insert: {
          created_at?: string;
          id?: string;
          name: string;
          notes?: string | null;
          owner_id?: string;
          project_id?: string | null;
          state?: string;
          target_date: string;
          updated_at?: string;
        };
        Update: {
          created_at?: string;
          id?: string;
          name?: string;
          notes?: string | null;
          owner_id?: string;
          project_id?: string | null;
          state?: string;
          target_date?: string;
          updated_at?: string;
        };
        Relationships: [
          {
            foreignKeyName: "milestones_owner_id_project_id_fkey";
            columns: ["owner_id", "project_id"];
            isOneToOne: false;
            referencedRelation: "projects";
            referencedColumns: ["owner_id", "id"];
          },
        ];
      };
      opportunities: {
        Row: {
          archived_at: string | null;
          area_of_interest: string | null;
          category: string;
          created_at: string;
          deadline: string | null;
          id: string;
          name: string;
          notes: string | null;
          owner_id: string;
          source_url: string | null;
          status: string;
          updated_at: string;
        };
        ComputedFields: never;
        Insert: {
          archived_at?: string | null;
          area_of_interest?: string | null;
          category?: string;
          created_at?: string;
          deadline?: string | null;
          id?: string;
          name: string;
          notes?: string | null;
          owner_id?: string;
          source_url?: string | null;
          status?: string;
          updated_at?: string;
        };
        Update: {
          archived_at?: string | null;
          area_of_interest?: string | null;
          category?: string;
          created_at?: string;
          deadline?: string | null;
          id?: string;
          name?: string;
          notes?: string | null;
          owner_id?: string;
          source_url?: string | null;
          status?: string;
          updated_at?: string;
        };
        Relationships: [];
      };
      opportunity_contacts: {
        Row: {
          contact_id: string;
          created_at: string;
          id: string;
          opportunity_id: string;
          owner_id: string;
          role: string | null;
          updated_at: string;
        };
        ComputedFields: never;
        Insert: {
          contact_id: string;
          created_at?: string;
          id?: string;
          opportunity_id: string;
          owner_id?: string;
          role?: string | null;
          updated_at?: string;
        };
        Update: {
          contact_id?: string;
          created_at?: string;
          id?: string;
          opportunity_id?: string;
          owner_id?: string;
          role?: string | null;
          updated_at?: string;
        };
        Relationships: [
          {
            foreignKeyName: "opportunity_contacts_owner_id_contact_id_fkey";
            columns: ["owner_id", "contact_id"];
            isOneToOne: false;
            referencedRelation: "contacts";
            referencedColumns: ["owner_id", "id"];
          },
          {
            foreignKeyName: "opportunity_contacts_owner_id_opportunity_id_fkey";
            columns: ["owner_id", "opportunity_id"];
            isOneToOne: false;
            referencedRelation: "opportunities";
            referencedColumns: ["owner_id", "id"];
          },
        ];
      };
      opportunity_tasks: {
        Row: {
          created_at: string;
          id: string;
          opportunity_id: string;
          owner_id: string;
          task_id: string;
          updated_at: string;
        };
        ComputedFields: never;
        Insert: {
          created_at?: string;
          id?: string;
          opportunity_id: string;
          owner_id?: string;
          task_id: string;
          updated_at?: string;
        };
        Update: {
          created_at?: string;
          id?: string;
          opportunity_id?: string;
          owner_id?: string;
          task_id?: string;
          updated_at?: string;
        };
        Relationships: [
          {
            foreignKeyName: "opportunity_tasks_owner_id_opportunity_id_fkey";
            columns: ["owner_id", "opportunity_id"];
            isOneToOne: false;
            referencedRelation: "opportunities";
            referencedColumns: ["owner_id", "id"];
          },
          {
            foreignKeyName: "opportunity_tasks_owner_id_task_id_fkey";
            columns: ["owner_id", "task_id"];
            isOneToOne: false;
            referencedRelation: "tasks";
            referencedColumns: ["owner_id", "id"];
          },
        ];
      };
      project_tasks: {
        Row: {
          created_at: string;
          id: string;
          owner_id: string;
          project_id: string;
          task_id: string;
          updated_at: string;
        };
        ComputedFields: never;
        Insert: {
          created_at?: string;
          id?: string;
          owner_id?: string;
          project_id: string;
          task_id: string;
          updated_at?: string;
        };
        Update: {
          created_at?: string;
          id?: string;
          owner_id?: string;
          project_id?: string;
          task_id?: string;
          updated_at?: string;
        };
        Relationships: [
          {
            foreignKeyName: "project_tasks_owner_id_project_id_fkey";
            columns: ["owner_id", "project_id"];
            isOneToOne: false;
            referencedRelation: "projects";
            referencedColumns: ["owner_id", "id"];
          },
          {
            foreignKeyName: "project_tasks_owner_id_task_id_fkey";
            columns: ["owner_id", "task_id"];
            isOneToOne: false;
            referencedRelation: "tasks";
            referencedColumns: ["owner_id", "id"];
          },
        ];
      };
      projects: {
        Row: {
          archived_at: string | null;
          contact_id: string | null;
          created_at: string;
          id: string;
          kind: string;
          name: string;
          notes: string | null;
          owner_id: string;
          status: string;
          target_date: string | null;
          updated_at: string;
        };
        ComputedFields: never;
        Insert: {
          archived_at?: string | null;
          contact_id?: string | null;
          created_at?: string;
          id?: string;
          kind?: string;
          name: string;
          notes?: string | null;
          owner_id?: string;
          status?: string;
          target_date?: string | null;
          updated_at?: string;
        };
        Update: {
          archived_at?: string | null;
          contact_id?: string | null;
          created_at?: string;
          id?: string;
          kind?: string;
          name?: string;
          notes?: string | null;
          owner_id?: string;
          status?: string;
          target_date?: string | null;
          updated_at?: string;
        };
        Relationships: [
          {
            foreignKeyName: "projects_owner_id_contact_id_fkey";
            columns: ["owner_id", "contact_id"];
            isOneToOne: false;
            referencedRelation: "contacts";
            referencedColumns: ["owner_id", "id"];
          },
        ];
      };
      reminders: {
        Row: {
          created_at: string;
          id: string;
          notes: string | null;
          owner_id: string;
          remind_on: string;
          state: string;
          task_id: string | null;
          title: string;
          updated_at: string;
        };
        ComputedFields: never;
        Insert: {
          created_at?: string;
          id?: string;
          notes?: string | null;
          owner_id?: string;
          remind_on: string;
          state?: string;
          task_id?: string | null;
          title: string;
          updated_at?: string;
        };
        Update: {
          created_at?: string;
          id?: string;
          notes?: string | null;
          owner_id?: string;
          remind_on?: string;
          state?: string;
          task_id?: string | null;
          title?: string;
          updated_at?: string;
        };
        Relationships: [
          {
            foreignKeyName: "reminders_owner_id_task_id_fkey";
            columns: ["owner_id", "task_id"];
            isOneToOne: false;
            referencedRelation: "tasks";
            referencedColumns: ["owner_id", "id"];
          },
        ];
      };
      requirement_courses: {
        Row: {
          course_id: string;
          created_at: string;
          id: string;
          owner_id: string;
          requirement_id: string;
          updated_at: string;
        };
        ComputedFields: never;
        Insert: {
          course_id: string;
          created_at?: string;
          id?: string;
          owner_id?: string;
          requirement_id: string;
          updated_at?: string;
        };
        Update: {
          course_id?: string;
          created_at?: string;
          id?: string;
          owner_id?: string;
          requirement_id?: string;
          updated_at?: string;
        };
        Relationships: [
          {
            foreignKeyName: "requirement_courses_owner_id_course_id_fkey";
            columns: ["owner_id", "course_id"];
            isOneToOne: false;
            referencedRelation: "courses";
            referencedColumns: ["owner_id", "id"];
          },
          {
            foreignKeyName: "requirement_courses_owner_id_requirement_id_fkey";
            columns: ["owner_id", "requirement_id"];
            isOneToOne: false;
            referencedRelation: "degree_requirements";
            referencedColumns: ["owner_id", "id"];
          },
        ];
      };
      requirement_tasks: {
        Row: {
          created_at: string;
          id: string;
          owner_id: string;
          requirement_id: string;
          task_id: string;
          updated_at: string;
        };
        ComputedFields: never;
        Insert: {
          created_at?: string;
          id?: string;
          owner_id?: string;
          requirement_id: string;
          task_id: string;
          updated_at?: string;
        };
        Update: {
          created_at?: string;
          id?: string;
          owner_id?: string;
          requirement_id?: string;
          task_id?: string;
          updated_at?: string;
        };
        Relationships: [
          {
            foreignKeyName: "requirement_tasks_owner_id_requirement_id_fkey";
            columns: ["owner_id", "requirement_id"];
            isOneToOne: false;
            referencedRelation: "degree_requirements";
            referencedColumns: ["owner_id", "id"];
          },
          {
            foreignKeyName: "requirement_tasks_owner_id_task_id_fkey";
            columns: ["owner_id", "task_id"];
            isOneToOne: false;
            referencedRelation: "tasks";
            referencedColumns: ["owner_id", "id"];
          },
        ];
      };
      study_plan_tasks: {
        Row: {
          created_at: string;
          id: string;
          owner_id: string;
          plan_id: string;
          task_id: string;
          updated_at: string;
        };
        ComputedFields: never;
        Insert: {
          created_at?: string;
          id?: string;
          owner_id?: string;
          plan_id: string;
          task_id: string;
          updated_at?: string;
        };
        Update: {
          created_at?: string;
          id?: string;
          owner_id?: string;
          plan_id?: string;
          task_id?: string;
          updated_at?: string;
        };
        Relationships: [
          {
            foreignKeyName: "study_plan_tasks_owner_id_plan_id_fkey";
            columns: ["owner_id", "plan_id"];
            isOneToOne: false;
            referencedRelation: "mcat_plans";
            referencedColumns: ["owner_id", "id"];
          },
          {
            foreignKeyName: "study_plan_tasks_owner_id_task_id_fkey";
            columns: ["owner_id", "task_id"];
            isOneToOne: false;
            referencedRelation: "tasks";
            referencedColumns: ["owner_id", "id"];
          },
        ];
      };
      study_sessions: {
        Row: {
          created_at: string;
          id: string;
          minutes: number;
          name: string;
          notes: string | null;
          owner_id: string;
          plan_id: string;
          state: string;
          study_date: string;
          updated_at: string;
        };
        ComputedFields: never;
        Insert: {
          created_at?: string;
          id?: string;
          minutes: number;
          name: string;
          notes?: string | null;
          owner_id?: string;
          plan_id: string;
          state?: string;
          study_date: string;
          updated_at?: string;
        };
        Update: {
          created_at?: string;
          id?: string;
          minutes?: number;
          name?: string;
          notes?: string | null;
          owner_id?: string;
          plan_id?: string;
          state?: string;
          study_date?: string;
          updated_at?: string;
        };
        Relationships: [
          {
            foreignKeyName: "study_sessions_owner_id_plan_id_fkey";
            columns: ["owner_id", "plan_id"];
            isOneToOne: false;
            referencedRelation: "mcat_plans";
            referencedColumns: ["owner_id", "id"];
          },
        ];
      };
      task_contacts: {
        Row: {
          contact_id: string;
          created_at: string;
          id: string;
          owner_id: string;
          task_id: string;
          updated_at: string;
        };
        ComputedFields: never;
        Insert: {
          contact_id: string;
          created_at?: string;
          id?: string;
          owner_id?: string;
          task_id: string;
          updated_at?: string;
        };
        Update: {
          contact_id?: string;
          created_at?: string;
          id?: string;
          owner_id?: string;
          task_id?: string;
          updated_at?: string;
        };
        Relationships: [
          {
            foreignKeyName: "task_contacts_owner_id_contact_id_fkey";
            columns: ["owner_id", "contact_id"];
            isOneToOne: false;
            referencedRelation: "contacts";
            referencedColumns: ["owner_id", "id"];
          },
          {
            foreignKeyName: "task_contacts_owner_id_task_id_fkey";
            columns: ["owner_id", "task_id"];
            isOneToOne: false;
            referencedRelation: "tasks";
            referencedColumns: ["owner_id", "id"];
          },
        ];
      };
      tasks: {
        Row: {
          archived_at: string | null;
          completed_at: string | null;
          created_at: string;
          description: string | null;
          due_date: string | null;
          id: string;
          owner_id: string;
          priority: string;
          state: string;
          title: string;
          updated_at: string;
        };
        ComputedFields: never;
        Insert: {
          archived_at?: string | null;
          completed_at?: string | null;
          created_at?: string;
          description?: string | null;
          due_date?: string | null;
          id?: string;
          owner_id?: string;
          priority?: string;
          state?: string;
          title: string;
          updated_at?: string;
        };
        Update: {
          archived_at?: string | null;
          completed_at?: string | null;
          created_at?: string;
          description?: string | null;
          due_date?: string | null;
          id?: string;
          owner_id?: string;
          priority?: string;
          state?: string;
          title?: string;
          updated_at?: string;
        };
        Relationships: [];
      };
    };
    Views: {
      [_ in never]: never;
    };
    Functions: {
      restore_records: { Args: { payload: Json }; Returns: number };
    };
    Enums: {
      [_ in never]: never;
    };
    CompositeTypes: {
      [_ in never]: never;
    };
  };
};

type DatabaseWithoutInternals = Omit<Database, "__InternalSupabase">;

type DefaultSchema = DatabaseWithoutInternals[Extract<
  keyof Database,
  "public"
>];

export type Tables<
  DefaultSchemaTableNameOrOptions extends
    | keyof (DefaultSchema["Tables"] & DefaultSchema["Views"])
    | { schema: keyof DatabaseWithoutInternals },
  TableName extends DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals;
  }
    ? keyof (DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"] &
        DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Views"])
    : never = never,
> = DefaultSchemaTableNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals;
}
  ? (DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"] &
      DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Views"])[TableName] extends {
      Row: infer R;
    }
    ? R
    : never
  : DefaultSchemaTableNameOrOptions extends keyof (DefaultSchema["Tables"] &
        DefaultSchema["Views"])
    ? (DefaultSchema["Tables"] &
        DefaultSchema["Views"])[DefaultSchemaTableNameOrOptions] extends {
        Row: infer R;
      }
      ? R
      : never
    : never;

export type TablesInsert<
  DefaultSchemaTableNameOrOptions extends
    | keyof DefaultSchema["Tables"]
    | { schema: keyof DatabaseWithoutInternals },
  TableName extends DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals;
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"]
    : never = never,
> = DefaultSchemaTableNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals;
}
  ? DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"][TableName] extends {
      Insert: infer I;
    }
    ? I
    : never
  : DefaultSchemaTableNameOrOptions extends keyof DefaultSchema["Tables"]
    ? DefaultSchema["Tables"][DefaultSchemaTableNameOrOptions] extends {
        Insert: infer I;
      }
      ? I
      : never
    : never;

export type TablesUpdate<
  DefaultSchemaTableNameOrOptions extends
    | keyof DefaultSchema["Tables"]
    | { schema: keyof DatabaseWithoutInternals },
  TableName extends DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals;
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"]
    : never = never,
> = DefaultSchemaTableNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals;
}
  ? DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"][TableName] extends {
      Update: infer U;
    }
    ? U
    : never
  : DefaultSchemaTableNameOrOptions extends keyof DefaultSchema["Tables"]
    ? DefaultSchema["Tables"][DefaultSchemaTableNameOrOptions] extends {
        Update: infer U;
      }
      ? U
      : never
    : never;

export type Enums<
  DefaultSchemaEnumNameOrOptions extends
    | keyof DefaultSchema["Enums"]
    | { schema: keyof DatabaseWithoutInternals },
  EnumName extends DefaultSchemaEnumNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals;
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaEnumNameOrOptions["schema"]]["Enums"]
    : never = never,
> = DefaultSchemaEnumNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals;
}
  ? DatabaseWithoutInternals[DefaultSchemaEnumNameOrOptions["schema"]]["Enums"][EnumName]
  : DefaultSchemaEnumNameOrOptions extends keyof DefaultSchema["Enums"]
    ? DefaultSchema["Enums"][DefaultSchemaEnumNameOrOptions]
    : never;

export type CompositeTypes<
  PublicCompositeTypeNameOrOptions extends
    | keyof DefaultSchema["CompositeTypes"]
    | { schema: keyof DatabaseWithoutInternals },
  CompositeTypeName extends PublicCompositeTypeNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals;
  }
    ? keyof DatabaseWithoutInternals[PublicCompositeTypeNameOrOptions["schema"]]["CompositeTypes"]
    : never = never,
> = PublicCompositeTypeNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals;
}
  ? DatabaseWithoutInternals[PublicCompositeTypeNameOrOptions["schema"]]["CompositeTypes"][CompositeTypeName]
  : PublicCompositeTypeNameOrOptions extends keyof DefaultSchema["CompositeTypes"]
    ? DefaultSchema["CompositeTypes"][PublicCompositeTypeNameOrOptions]
    : never;

export const Constants = {
  public: {
    Enums: {},
  },
} as const;
