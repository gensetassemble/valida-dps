export type Json =
  | string
  | number
  | boolean
  | null
  | { [key: string]: Json | undefined }
  | Json[];

export type Database = {
  // Allows to automatically instantiate createClient with right options
  // instead of createClient<Database, { PostgrestVersion: 'XX' }>(URL, KEY)
  __InternalSupabase: {
    PostgrestVersion: "14.18";
  };
  public: {
    Tables: {
      email_outbox: {
        Row: {
          last_action_reason: string | null;
          attempt_count: number
          body: string
          branch_code: string
          claim_token: string | null
          claimed_at: string | null
          contact_id: string | null
          created_at: string
          created_by: string | null
          dedupe_key: string
          domain: string
          id: string
          kind: string
          mode: string
          next_attempt_at: string
          provider_request_id: string | null
          recipient: string
          recipient_profile_id: string | null
          record_id: string
          result_code: string | null
          source_revision: string
          state: string
          subject: string
          updated_at: string
        }
        Insert: {
          last_action_reason?: string | null;
          attempt_count?: number
          body: string
          branch_code: string
          claim_token?: string | null
          claimed_at?: string | null
          contact_id?: string | null
          created_at?: string
          created_by?: string | null
          dedupe_key: string
          domain: string
          id?: string
          kind: string
          mode: string
          next_attempt_at?: string
          provider_request_id?: string | null
          recipient: string
          recipient_profile_id?: string | null
          record_id: string
          result_code?: string | null
          source_revision: string
          state?: string
          subject: string
          updated_at?: string
        }
        Update: {
          last_action_reason?: string | null;
          attempt_count?: number
          body?: string
          branch_code?: string
          claim_token?: string | null
          claimed_at?: string | null
          contact_id?: string | null
          created_at?: string
          created_by?: string | null
          dedupe_key?: string
          domain?: string
          id?: string
          kind?: string
          mode?: string
          next_attempt_at?: string
          provider_request_id?: string | null
          recipient?: string
          recipient_profile_id?: string | null
          record_id?: string
          result_code?: string | null
          source_revision?: string
          state?: string
          subject?: string
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "email_outbox_branch_code_fkey"
            columns: ["branch_code"]
            isOneToOne: false
            referencedRelation: "branches"
            referencedColumns: ["code"]
          },
          {
            foreignKeyName: "email_outbox_contact_id_fkey"
            columns: ["contact_id"]
            isOneToOne: false
            referencedRelation: "client_contacts"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "email_outbox_recipient_profile_id_fkey"
            columns: ["recipient_profile_id"]
            isOneToOne: false
            referencedRelation: "profile_identity_records"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "email_outbox_recipient_profile_id_fkey"
            columns: ["recipient_profile_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      email_delivery_events: {
        Row: {
          reason: string | null;
          actor_id: string | null
          code: string | null
          id: number
          occurred_at: string
          outbox_id: string
          state: string
        }
        Insert: {
          reason?: string | null;
          actor_id?: string | null
          code?: string | null
          id?: never
          occurred_at?: string
          outbox_id: string
          state: string
        }
        Update: {
          reason?: string | null;
          actor_id?: string | null
          code?: string | null
          id?: never
          occurred_at?: string
          outbox_id?: string
          state?: string
        }
        Relationships: [
          {
            foreignKeyName: "email_delivery_events_outbox_id_fkey"
            columns: ["outbox_id"]
            isOneToOne: false
            referencedRelation: "email_outbox"
            referencedColumns: ["id"]
          },
        ]
      }
      email_reminder_settings: {
        Row: {
          branch_code: string
          days: number[]
          enabled: boolean
          id: string
          updated_at: string
          updated_by: string | null
        }
        Insert: {
          branch_code: string
          days?: number[]
          enabled?: boolean
          id?: string
          updated_at?: string
          updated_by?: string | null
        }
        Update: {
          branch_code?: string
          days?: number[]
          enabled?: boolean
          id?: string
          updated_at?: string
          updated_by?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "email_reminder_settings_branch_code_fkey"
            columns: ["branch_code"]
            isOneToOne: true
            referencedRelation: "branches"
            referencedColumns: ["code"]
          },
        ]
      }
      audit_logs: {
        Row: {
          action: string;
          actor_id: string | null;
          branch_code: string;
          database_actor: string;
          id: string;
          new_values: Json | null;
          occurred_at: string;
          old_values: Json | null;
          record_id: string;
          table_name: string;
        };
        Insert: {
          action: string;
          actor_id?: string | null;
          branch_code: string;
          database_actor: string;
          id?: string;
          new_values?: Json | null;
          occurred_at?: string;
          old_values?: Json | null;
          record_id: string;
          table_name: string;
        };
        Update: {
          action?: string;
          actor_id?: string | null;
          branch_code?: string;
          database_actor?: string;
          id?: string;
          new_values?: Json | null;
          occurred_at?: string;
          old_values?: Json | null;
          record_id?: string;
          table_name?: string;
        };
        Relationships: [
          {
            foreignKeyName: "audit_logs_branch_code_fkey";
            columns: ["branch_code"];
            isOneToOne: false;
            referencedRelation: "branches";
            referencedColumns: ["code"];
          },
        ];
      };
      branches: {
        Row: {
          code: string;
          created_at: string;
          created_by: string | null;
          is_active: boolean;
          name: string;
          region: string | null;
          timezone: string;
          updated_at: string;
          updated_by: string | null;
        };
        Insert: {
          code: string;
          created_at?: string;
          created_by?: string | null;
          is_active?: boolean;
          name: string;
          region?: string | null;
          timezone?: string;
          updated_at?: string;
          updated_by?: string | null;
        };
        Update: {
          code?: string;
          created_at?: string;
          created_by?: string | null;
          is_active?: boolean;
          name?: string;
          region?: string | null;
          timezone?: string;
          updated_at?: string;
          updated_by?: string | null;
        };
        Relationships: [];
      };
      calibration_request_events: {
        Row: {
          actor_id: string | null;
          branch_code: string;
          created_at: string;
          id: string;
          new_status: string;
          notes: string;
          previous_status: string | null;
          request_id: string;
          updated_at: string;
        };
        Insert: {
          actor_id?: string | null;
          branch_code: string;
          created_at?: string;
          id?: string;
          new_status: string;
          notes: string;
          previous_status?: string | null;
          request_id: string;
          updated_at?: string;
        };
        Update: {
          actor_id?: string | null;
          branch_code?: string;
          created_at?: string;
          id?: string;
          new_status?: string;
          notes?: string;
          previous_status?: string | null;
          request_id?: string;
          updated_at?: string;
        };
        Relationships: [
          {
            foreignKeyName: "calibration_request_events_branch_code_fkey";
            columns: ["branch_code"];
            isOneToOne: false;
            referencedRelation: "branches";
            referencedColumns: ["code"];
          },
          {
            foreignKeyName: "calibration_request_events_request_id_fkey";
            columns: ["request_id"];
            isOneToOne: false;
            referencedRelation: "calibration_requests";
            referencedColumns: ["id"];
          },
        ];
      };
      calibration_requests: {
        Row: {
          equipment_ids: string[] | null;
          items_snapshot: Json;
          item_details: Json;
          portfolio_code_snapshot: string | null;
          supervisor_title: string | null;
          signature_place: string;
          certificate_name: string;
          certificate_address: string | null;
          branch_code: string;
          calibration_id: string | null;
          created_at: string;
          created_by: string | null;
          equipment_id: string;
          equipment_snapshot: Json;
          estimated_cost: number | null;
          estimated_days: number | null;
          history_deleted_at: string | null;
          history_deleted_by: string | null;
          id: string;
          laboratory: string | null;
          notes: string;
          quantity: number;
          request_kind: string;
          request_number: string | null;
          requester_employee_id: string | null;
          requester_name: string | null;
          requester_npp: string | null;
          requester_signed: boolean;
          resolution_class: string | null;
          signed_document_id: string | null;
          status: string;
          supervisor_name: string | null;
          supervisor_profile_id: string | null;
          supervisor_signed: boolean;
          unit_name: string | null;
          updated_at: string;
          updated_by: string | null;
          version: number;
        };
        Insert: {
          equipment_ids?: string[] | null;
          items_snapshot?: Json;
          item_details?: Json;
          portfolio_code_snapshot?: string | null;
          supervisor_title?: string | null;
          signature_place?: string;
          certificate_name?: string;
          certificate_address?: string | null;
          branch_code: string;
          calibration_id?: string | null;
          created_at?: string;
          created_by?: string | null;
          equipment_id: string;
          equipment_snapshot?: Json;
          estimated_cost?: number | null;
          estimated_days?: number | null;
          history_deleted_at?: string | null;
          history_deleted_by?: string | null;
          id?: string;
          laboratory?: string | null;
          notes?: string;
          quantity?: number;
          request_kind?: string;
          request_number?: string | null;
          requester_employee_id?: string | null;
          requester_name?: string | null;
          requester_npp?: string | null;
          requester_signed?: boolean;
          resolution_class?: string | null;
          signed_document_id?: string | null;
          status?: string;
          supervisor_name?: string | null;
          supervisor_profile_id?: string | null;
          supervisor_signed?: boolean;
          unit_name?: string | null;
          updated_at?: string;
          updated_by?: string | null;
          version?: number;
        };
        Update: {
          equipment_ids?: string[] | null;
          items_snapshot?: Json;
          item_details?: Json;
          portfolio_code_snapshot?: string | null;
          supervisor_title?: string | null;
          signature_place?: string;
          certificate_name?: string;
          certificate_address?: string | null;
          branch_code?: string;
          calibration_id?: string | null;
          created_at?: string;
          created_by?: string | null;
          equipment_id?: string;
          equipment_snapshot?: Json;
          estimated_cost?: number | null;
          estimated_days?: number | null;
          history_deleted_at?: string | null;
          history_deleted_by?: string | null;
          id?: string;
          laboratory?: string | null;
          notes?: string;
          quantity?: number;
          request_kind?: string;
          request_number?: string | null;
          requester_employee_id?: string | null;
          requester_name?: string | null;
          requester_npp?: string | null;
          requester_signed?: boolean;
          resolution_class?: string | null;
          signed_document_id?: string | null;
          status?: string;
          supervisor_name?: string | null;
          supervisor_profile_id?: string | null;
          supervisor_signed?: boolean;
          unit_name?: string | null;
          updated_at?: string;
          updated_by?: string | null;
          version?: number;
        };
        Relationships: [
          {
            foreignKeyName: "calibration_requests_branch_code_fkey";
            columns: ["branch_code"];
            isOneToOne: false;
            referencedRelation: "branches";
            referencedColumns: ["code"];
          },
          {
            foreignKeyName: "calibration_requests_calibration_id_fkey";
            columns: ["calibration_id"];
            isOneToOne: false;
            referencedRelation: "calibration_monitoring_records";
            referencedColumns: ["id"];
          },
          {
            foreignKeyName: "calibration_requests_calibration_id_fkey";
            columns: ["calibration_id"];
            isOneToOne: false;
            referencedRelation: "calibration_records";
            referencedColumns: ["id"];
          },
          {
            foreignKeyName: "calibration_requests_calibration_id_fkey";
            columns: ["calibration_id"];
            isOneToOne: false;
            referencedRelation: "calibrations";
            referencedColumns: ["id"];
          },
          {
            foreignKeyName: "calibration_requests_calibration_id_fkey";
            columns: ["calibration_id"];
            isOneToOne: false;
            referencedRelation: "equipment_monitoring_records";
            referencedColumns: ["latest_calibration_id"];
          },
          {
            foreignKeyName: "calibration_requests_calibration_id_fkey";
            columns: ["calibration_id"];
            isOneToOne: false;
            referencedRelation: "equipment_records";
            referencedColumns: ["latest_calibration_id"];
          },
          {
            foreignKeyName: "calibration_requests_equipment_id_branch_code_fkey";
            columns: ["equipment_id", "branch_code"];
            isOneToOne: false;
            referencedRelation: "equipment";
            referencedColumns: ["id", "branch_code"];
          },
          {
            foreignKeyName: "calibration_requests_equipment_id_branch_code_fkey";
            columns: ["equipment_id", "branch_code"];
            isOneToOne: false;
            referencedRelation: "equipment_monitoring_records";
            referencedColumns: ["id", "branch_code"];
          },
          {
            foreignKeyName: "calibration_requests_equipment_id_branch_code_fkey";
            columns: ["equipment_id", "branch_code"];
            isOneToOne: false;
            referencedRelation: "equipment_records";
            referencedColumns: ["id", "branch_code"];
          },
          {
            foreignKeyName: "calibration_requests_history_deleted_by_fkey";
            columns: ["history_deleted_by"];
            isOneToOne: false;
            referencedRelation: "profile_identity_records";
            referencedColumns: ["id"];
          },
          {
            foreignKeyName: "calibration_requests_history_deleted_by_fkey";
            columns: ["history_deleted_by"];
            isOneToOne: false;
            referencedRelation: "profiles";
            referencedColumns: ["id"];
          },
          {
            foreignKeyName: "calibration_requests_requester_employee_id_branch_code_fkey";
            columns: ["requester_employee_id", "branch_code"];
            isOneToOne: false;
            referencedRelation: "employee_directory";
            referencedColumns: ["id", "branch_code"];
          },
          {
            foreignKeyName: "calibration_requests_requester_employee_id_branch_code_fkey";
            columns: ["requester_employee_id", "branch_code"];
            isOneToOne: false;
            referencedRelation: "employee_directory_records";
            referencedColumns: ["id", "branch_code"];
          },
          {
            foreignKeyName: "calibration_requests_signed_document_id_fkey";
            columns: ["signed_document_id"];
            isOneToOne: false;
            referencedRelation: "workflow_documents";
            referencedColumns: ["id"];
          },
          {
            foreignKeyName: "calibration_requests_supervisor_profile_id_fkey";
            columns: ["supervisor_profile_id"];
            isOneToOne: false;
            referencedRelation: "profile_identity_records";
            referencedColumns: ["id"];
          },
          {
            foreignKeyName: "calibration_requests_supervisor_profile_id_fkey";
            columns: ["supervisor_profile_id"];
            isOneToOne: false;
            referencedRelation: "profiles";
            referencedColumns: ["id"];
          },
        ];
      };
      calibrations: {
        Row: {
          branch_code: string;
          calculated_due_date: string | null;
          calculation_base: string | null;
          calibration_date: string | null;
          calibration_date_original: string | null;
          calibration_external: string | null;
          calibration_internal: string | null;
          certificate_number: string | null;
          correction_factor: string | null;
          created_at: string;
          created_by: string | null;
          date_basis: string | null;
          date_source: string | null;
          due_date: string | null;
          due_date_original: string | null;
          equipment_id: string;
          id: string;
          interval_label: string | null;
          interval_months: number | null;
          is_active: boolean;
          issue_date: string | null;
          laboratory: string | null;
          monitoring_measurements: Json | null;
          notes: string | null;
          reported_due_date: string | null;
          resolution_note: string | null;
          result: string | null;
          significant_no: string | null;
          significant_yes: string | null;
          source_import_row_id: string | null;
          updated_at: string;
          updated_by: string | null;
          verification_note: string | null;
          verification_status: string;
          verified_at: string | null;
          verified_by: string | null;
        };
        Insert: {
          branch_code?: string;
          calculated_due_date?: string | null;
          calculation_base?: string | null;
          calibration_date?: string | null;
          calibration_date_original?: string | null;
          calibration_external?: string | null;
          calibration_internal?: string | null;
          certificate_number?: string | null;
          correction_factor?: string | null;
          created_at?: string;
          created_by?: string | null;
          date_basis?: string | null;
          date_source?: string | null;
          due_date?: string | null;
          due_date_original?: string | null;
          equipment_id: string;
          id?: string;
          interval_label?: string | null;
          interval_months?: number | null;
          is_active?: boolean;
          issue_date?: string | null;
          laboratory?: string | null;
          monitoring_measurements?: Json | null;
          notes?: string | null;
          reported_due_date?: string | null;
          resolution_note?: string | null;
          result?: string | null;
          significant_no?: string | null;
          significant_yes?: string | null;
          source_import_row_id?: string | null;
          updated_at?: string;
          updated_by?: string | null;
          verification_note?: string | null;
          verification_status?: string;
          verified_at?: string | null;
          verified_by?: string | null;
        };
        Update: {
          branch_code?: string;
          calculated_due_date?: string | null;
          calculation_base?: string | null;
          calibration_date?: string | null;
          calibration_date_original?: string | null;
          calibration_external?: string | null;
          calibration_internal?: string | null;
          certificate_number?: string | null;
          correction_factor?: string | null;
          created_at?: string;
          created_by?: string | null;
          date_basis?: string | null;
          date_source?: string | null;
          due_date?: string | null;
          due_date_original?: string | null;
          equipment_id?: string;
          id?: string;
          interval_label?: string | null;
          interval_months?: number | null;
          is_active?: boolean;
          issue_date?: string | null;
          laboratory?: string | null;
          monitoring_measurements?: Json | null;
          notes?: string | null;
          reported_due_date?: string | null;
          resolution_note?: string | null;
          result?: string | null;
          significant_no?: string | null;
          significant_yes?: string | null;
          source_import_row_id?: string | null;
          updated_at?: string;
          updated_by?: string | null;
          verification_note?: string | null;
          verification_status?: string;
          verified_at?: string | null;
          verified_by?: string | null;
        };
        Relationships: [
          {
            foreignKeyName: "calibrations_branch_code_fkey";
            columns: ["branch_code"];
            isOneToOne: false;
            referencedRelation: "branches";
            referencedColumns: ["code"];
          },
          {
            foreignKeyName: "calibrations_equipment_id_branch_code_fkey";
            columns: ["equipment_id", "branch_code"];
            isOneToOne: false;
            referencedRelation: "equipment";
            referencedColumns: ["id", "branch_code"];
          },
          {
            foreignKeyName: "calibrations_equipment_id_branch_code_fkey";
            columns: ["equipment_id", "branch_code"];
            isOneToOne: false;
            referencedRelation: "equipment_monitoring_records";
            referencedColumns: ["id", "branch_code"];
          },
          {
            foreignKeyName: "calibrations_equipment_id_branch_code_fkey";
            columns: ["equipment_id", "branch_code"];
            isOneToOne: false;
            referencedRelation: "equipment_records";
            referencedColumns: ["id", "branch_code"];
          },
          {
            foreignKeyName: "calibrations_source_import_row_id_fkey";
            columns: ["source_import_row_id"];
            isOneToOne: true;
            referencedRelation: "import_rows";
            referencedColumns: ["id"];
          },
          {
            foreignKeyName: "calibrations_verified_by_fkey";
            columns: ["verified_by"];
            isOneToOne: false;
            referencedRelation: "profile_identity_records";
            referencedColumns: ["id"];
          },
          {
            foreignKeyName: "calibrations_verified_by_fkey";
            columns: ["verified_by"];
            isOneToOne: false;
            referencedRelation: "profiles";
            referencedColumns: ["id"];
          },
        ];
      };
      certificate_types: {
        Row: {
          branch_code: string;
          category: string;
          code: string;
          created_at: string;
          created_by: string | null;
          default_validity_months: number | null;
          id: string;
          is_active: boolean;
          issuer: string | null;
          name: string;
          regulation_reference: string | null;
          reminder_days: number[];
          updated_at: string;
          updated_by: string | null;
        };
        Insert: {
          branch_code?: string;
          category: string;
          code: string;
          created_at?: string;
          created_by?: string | null;
          default_validity_months?: number | null;
          id?: string;
          is_active?: boolean;
          issuer?: string | null;
          name: string;
          regulation_reference?: string | null;
          reminder_days?: number[];
          updated_at?: string;
          updated_by?: string | null;
        };
        Update: {
          branch_code?: string;
          category?: string;
          code?: string;
          created_at?: string;
          created_by?: string | null;
          default_validity_months?: number | null;
          id?: string;
          is_active?: boolean;
          issuer?: string | null;
          name?: string;
          regulation_reference?: string | null;
          reminder_days?: number[];
          updated_at?: string;
          updated_by?: string | null;
        };
        Relationships: [
          {
            foreignKeyName: "certificate_types_branch_code_fkey";
            columns: ["branch_code"];
            isOneToOne: false;
            referencedRelation: "branches";
            referencedColumns: ["code"];
          },
        ];
      };
      client_assignment_history: {
        Row: {
          branch_code: string;
          changed_at: string;
          changed_by: string | null;
          client_id: string;
          id: string;
          new_account_manager_id: string | null;
          old_account_manager_id: string | null;
          reason: string;
        };
        Insert: {
          branch_code: string;
          changed_at?: string;
          changed_by?: string | null;
          client_id: string;
          id?: string;
          new_account_manager_id?: string | null;
          old_account_manager_id?: string | null;
          reason: string;
        };
        Update: {
          branch_code?: string;
          changed_at?: string;
          changed_by?: string | null;
          client_id?: string;
          id?: string;
          new_account_manager_id?: string | null;
          old_account_manager_id?: string | null;
          reason?: string;
        };
        Relationships: [
          {
            foreignKeyName: "client_assignment_history_branch_code_fkey";
            columns: ["branch_code"];
            isOneToOne: false;
            referencedRelation: "branches";
            referencedColumns: ["code"];
          },
          {
            foreignKeyName: "client_assignment_history_changed_by_fkey";
            columns: ["changed_by"];
            isOneToOne: false;
            referencedRelation: "profile_identity_records";
            referencedColumns: ["id"];
          },
          {
            foreignKeyName: "client_assignment_history_changed_by_fkey";
            columns: ["changed_by"];
            isOneToOne: false;
            referencedRelation: "profiles";
            referencedColumns: ["id"];
          },
          {
            foreignKeyName: "client_assignment_history_client_id_branch_code_fkey";
            columns: ["client_id", "branch_code"];
            isOneToOne: false;
            referencedRelation: "clients";
            referencedColumns: ["id", "branch_code"];
          },
          {
            foreignKeyName: "client_assignment_history_new_account_manager_id_fkey";
            columns: ["new_account_manager_id"];
            isOneToOne: false;
            referencedRelation: "profile_identity_records";
            referencedColumns: ["id"];
          },
          {
            foreignKeyName: "client_assignment_history_new_account_manager_id_fkey";
            columns: ["new_account_manager_id"];
            isOneToOne: false;
            referencedRelation: "profiles";
            referencedColumns: ["id"];
          },
          {
            foreignKeyName: "client_assignment_history_old_account_manager_id_fkey";
            columns: ["old_account_manager_id"];
            isOneToOne: false;
            referencedRelation: "profile_identity_records";
            referencedColumns: ["id"];
          },
          {
            foreignKeyName: "client_assignment_history_old_account_manager_id_fkey";
            columns: ["old_account_manager_id"];
            isOneToOne: false;
            referencedRelation: "profiles";
            referencedColumns: ["id"];
          },
        ];
      };
      client_certificates: {
        Row: {
          branch_code: string;
          capacity: string | null;
          certificate_number: string | null;
          certificate_type_id: string;
          client_id: string;
          contract_reference: string | null;
          created_at: string;
          created_by: string | null;
          expiry_date: string | null;
          id: string;
          inspection_date: string | null;
          inspector_employee_id: string | null;
          installation_location: string | null;
          interval_months: number | null;
          is_active: boolean;
          is_example: boolean;
          issue_date: string | null;
          notes: string | null;
          object_serial: string | null;
          object_type: string | null;
          order_reference: string | null;
          portfolio_id: string | null;
          previous_certificate_id: string | null;
          previous_order_value: number | null;
          renewal_status: string;
          source_import_row_id: string | null;
          updated_at: string;
          updated_by: string | null;
          verification_note: string | null;
          verification_status: string;
          verified_at: string | null;
          verified_by: string | null;
        };
        Insert: {
          branch_code?: string;
          capacity?: string | null;
          certificate_number?: string | null;
          certificate_type_id: string;
          client_id: string;
          contract_reference?: string | null;
          created_at?: string;
          created_by?: string | null;
          expiry_date?: string | null;
          id?: string;
          inspection_date?: string | null;
          inspector_employee_id?: string | null;
          installation_location?: string | null;
          interval_months?: number | null;
          is_active?: boolean;
          is_example?: boolean;
          issue_date?: string | null;
          notes?: string | null;
          object_serial?: string | null;
          object_type?: string | null;
          order_reference?: string | null;
          portfolio_id?: string | null;
          previous_certificate_id?: string | null;
          previous_order_value?: number | null;
          renewal_status?: string;
          source_import_row_id?: string | null;
          updated_at?: string;
          updated_by?: string | null;
          verification_note?: string | null;
          verification_status?: string;
          verified_at?: string | null;
          verified_by?: string | null;
        };
        Update: {
          branch_code?: string;
          capacity?: string | null;
          certificate_number?: string | null;
          certificate_type_id?: string;
          client_id?: string;
          contract_reference?: string | null;
          created_at?: string;
          created_by?: string | null;
          expiry_date?: string | null;
          id?: string;
          inspection_date?: string | null;
          inspector_employee_id?: string | null;
          installation_location?: string | null;
          interval_months?: number | null;
          is_active?: boolean;
          is_example?: boolean;
          issue_date?: string | null;
          notes?: string | null;
          object_serial?: string | null;
          object_type?: string | null;
          order_reference?: string | null;
          portfolio_id?: string | null;
          previous_certificate_id?: string | null;
          previous_order_value?: number | null;
          renewal_status?: string;
          source_import_row_id?: string | null;
          updated_at?: string;
          updated_by?: string | null;
          verification_note?: string | null;
          verification_status?: string;
          verified_at?: string | null;
          verified_by?: string | null;
        };
        Relationships: [
          {
            foreignKeyName: "client_certificates_branch_code_fkey";
            columns: ["branch_code"];
            isOneToOne: false;
            referencedRelation: "branches";
            referencedColumns: ["code"];
          },
          {
            foreignKeyName: "client_certificates_certificate_type_id_branch_code_fkey";
            columns: ["certificate_type_id", "branch_code"];
            isOneToOne: false;
            referencedRelation: "certificate_types";
            referencedColumns: ["id", "branch_code"];
          },
          {
            foreignKeyName: "client_certificates_client_id_branch_code_fkey";
            columns: ["client_id", "branch_code"];
            isOneToOne: false;
            referencedRelation: "clients";
            referencedColumns: ["id", "branch_code"];
          },
          {
            foreignKeyName: "client_certificates_inspector_employee_id_branch_code_fkey";
            columns: ["inspector_employee_id", "branch_code"];
            isOneToOne: false;
            referencedRelation: "employee_directory";
            referencedColumns: ["id", "branch_code"];
          },
          {
            foreignKeyName: "client_certificates_inspector_employee_id_branch_code_fkey";
            columns: ["inspector_employee_id", "branch_code"];
            isOneToOne: false;
            referencedRelation: "employee_directory_records";
            referencedColumns: ["id", "branch_code"];
          },
          {
            foreignKeyName: "client_certificates_portfolio_id_branch_code_fkey";
            columns: ["portfolio_id", "branch_code"];
            isOneToOne: false;
            referencedRelation: "portfolio_pic_records";
            referencedColumns: ["id", "branch_code"];
          },
          {
            foreignKeyName: "client_certificates_portfolio_id_branch_code_fkey";
            columns: ["portfolio_id", "branch_code"];
            isOneToOne: false;
            referencedRelation: "portfolios";
            referencedColumns: ["id", "branch_code"];
          },
          {
            foreignKeyName: "client_certificates_previous_certificate_id_fkey";
            columns: ["previous_certificate_id"];
            isOneToOne: false;
            referencedRelation: "client_certificate_display_records";
            referencedColumns: ["id"];
          },
          {
            foreignKeyName: "client_certificates_previous_certificate_id_fkey";
            columns: ["previous_certificate_id"];
            isOneToOne: false;
            referencedRelation: "client_certificate_records";
            referencedColumns: ["id"];
          },
          {
            foreignKeyName: "client_certificates_previous_certificate_id_fkey";
            columns: ["previous_certificate_id"];
            isOneToOne: false;
            referencedRelation: "client_certificates";
            referencedColumns: ["id"];
          },
          {
            foreignKeyName: "client_certificates_previous_certificate_id_fkey";
            columns: ["previous_certificate_id"];
            isOneToOne: false;
            referencedRelation: "renewal_board_display_records";
            referencedColumns: ["id"];
          },
          {
            foreignKeyName: "client_certificates_previous_certificate_id_fkey";
            columns: ["previous_certificate_id"];
            isOneToOne: false;
            referencedRelation: "renewal_board_records";
            referencedColumns: ["id"];
          },
          {
            foreignKeyName: "client_certificates_source_import_row_id_fkey";
            columns: ["source_import_row_id"];
            isOneToOne: true;
            referencedRelation: "import_rows";
            referencedColumns: ["id"];
          },
          {
            foreignKeyName: "client_certificates_verified_by_fkey";
            columns: ["verified_by"];
            isOneToOne: false;
            referencedRelation: "profile_identity_records";
            referencedColumns: ["id"];
          },
          {
            foreignKeyName: "client_certificates_verified_by_fkey";
            columns: ["verified_by"];
            isOneToOne: false;
            referencedRelation: "profiles";
            referencedColumns: ["id"];
          },
        ];
      };
      client_contacts: {
        Row: {
          branch_code: string;
          client_id: string;
          created_at: string;
          created_by: string | null;
          department: string | null;
          email: string | null;
          id: string;
          is_active: boolean;
          is_primary: boolean;
          name: string;
          phone: string | null;
          position: string | null;
          updated_at: string;
          updated_by: string | null;
          verification_note: string | null;
          verification_status: string;
          verified_at: string | null;
          verified_by: string | null;
          whatsapp: string | null;
        };
        Insert: {
          branch_code?: string;
          client_id: string;
          created_at?: string;
          created_by?: string | null;
          department?: string | null;
          email?: string | null;
          id?: string;
          is_active?: boolean;
          is_primary?: boolean;
          name: string;
          phone?: string | null;
          position?: string | null;
          updated_at?: string;
          updated_by?: string | null;
          verification_note?: string | null;
          verification_status?: string;
          verified_at?: string | null;
          verified_by?: string | null;
          whatsapp?: string | null;
        };
        Update: {
          branch_code?: string;
          client_id?: string;
          created_at?: string;
          created_by?: string | null;
          department?: string | null;
          email?: string | null;
          id?: string;
          is_active?: boolean;
          is_primary?: boolean;
          name?: string;
          phone?: string | null;
          position?: string | null;
          updated_at?: string;
          updated_by?: string | null;
          verification_note?: string | null;
          verification_status?: string;
          verified_at?: string | null;
          verified_by?: string | null;
          whatsapp?: string | null;
        };
        Relationships: [
          {
            foreignKeyName: "client_contacts_branch_code_fkey";
            columns: ["branch_code"];
            isOneToOne: false;
            referencedRelation: "branches";
            referencedColumns: ["code"];
          },
          {
            foreignKeyName: "client_contacts_client_id_branch_code_fkey";
            columns: ["client_id", "branch_code"];
            isOneToOne: false;
            referencedRelation: "clients";
            referencedColumns: ["id", "branch_code"];
          },
          {
            foreignKeyName: "client_contacts_verified_by_fkey";
            columns: ["verified_by"];
            isOneToOne: false;
            referencedRelation: "profile_identity_records";
            referencedColumns: ["id"];
          },
          {
            foreignKeyName: "client_contacts_verified_by_fkey";
            columns: ["verified_by"];
            isOneToOne: false;
            referencedRelation: "profiles";
            referencedColumns: ["id"];
          },
        ];
      };
      clients: {
        Row: {
          account_manager_id: string | null;
          address: string | null;
          assignment_reason: string | null;
          branch_code: string;
          created_at: string;
          created_by: string | null;
          example_am_label: string | null;
          id: string;
          industry_sector: string | null;
          is_active: boolean;
          is_example: boolean;
          marketing_contact_id: string | null;
          name: string;
          portfolio_id: string | null;
          site_location: string | null;
          updated_at: string;
          updated_by: string | null;
          verification_note: string | null;
          verification_status: string;
          verified_at: string | null;
          verified_by: string | null;
          work_area_id: string | null;
        };
        Insert: {
          account_manager_id?: string | null;
          address?: string | null;
          assignment_reason?: string | null;
          branch_code?: string;
          created_at?: string;
          created_by?: string | null;
          example_am_label?: string | null;
          id?: string;
          industry_sector?: string | null;
          is_active?: boolean;
          is_example?: boolean;
          marketing_contact_id?: string | null;
          name: string;
          portfolio_id?: string | null;
          site_location?: string | null;
          updated_at?: string;
          updated_by?: string | null;
          verification_note?: string | null;
          verification_status?: string;
          verified_at?: string | null;
          verified_by?: string | null;
          work_area_id?: string | null;
        };
        Update: {
          account_manager_id?: string | null;
          address?: string | null;
          assignment_reason?: string | null;
          branch_code?: string;
          created_at?: string;
          created_by?: string | null;
          example_am_label?: string | null;
          id?: string;
          industry_sector?: string | null;
          is_active?: boolean;
          is_example?: boolean;
          marketing_contact_id?: string | null;
          name?: string;
          portfolio_id?: string | null;
          site_location?: string | null;
          updated_at?: string;
          updated_by?: string | null;
          verification_note?: string | null;
          verification_status?: string;
          verified_at?: string | null;
          verified_by?: string | null;
          work_area_id?: string | null;
        };
        Relationships: [
          {
            foreignKeyName: "clients_account_manager_id_fkey";
            columns: ["account_manager_id"];
            isOneToOne: false;
            referencedRelation: "profile_identity_records";
            referencedColumns: ["id"];
          },
          {
            foreignKeyName: "clients_account_manager_id_fkey";
            columns: ["account_manager_id"];
            isOneToOne: false;
            referencedRelation: "profiles";
            referencedColumns: ["id"];
          },
          {
            foreignKeyName: "clients_branch_code_fkey";
            columns: ["branch_code"];
            isOneToOne: false;
            referencedRelation: "branches";
            referencedColumns: ["code"];
          },
          {
            foreignKeyName: "clients_marketing_contact_branch_fk";
            columns: ["marketing_contact_id", "branch_code"];
            isOneToOne: false;
            referencedRelation: "marketing_contacts";
            referencedColumns: ["id", "branch_code"];
          },
          {
            foreignKeyName: "clients_portfolio_id_branch_code_fkey";
            columns: ["portfolio_id", "branch_code"];
            isOneToOne: false;
            referencedRelation: "portfolio_pic_records";
            referencedColumns: ["id", "branch_code"];
          },
          {
            foreignKeyName: "clients_portfolio_id_branch_code_fkey";
            columns: ["portfolio_id", "branch_code"];
            isOneToOne: false;
            referencedRelation: "portfolios";
            referencedColumns: ["id", "branch_code"];
          },
          {
            foreignKeyName: "clients_verified_by_fkey";
            columns: ["verified_by"];
            isOneToOne: false;
            referencedRelation: "profile_identity_records";
            referencedColumns: ["id"];
          },
          {
            foreignKeyName: "clients_verified_by_fkey";
            columns: ["verified_by"];
            isOneToOne: false;
            referencedRelation: "profiles";
            referencedColumns: ["id"];
          },
          {
            foreignKeyName: "clients_work_area_id_branch_code_fkey";
            columns: ["work_area_id", "branch_code"];
            isOneToOne: false;
            referencedRelation: "work_areas";
            referencedColumns: ["id", "branch_code"];
          },
        ];
      };
      employee_directory: {
        Row: {
          archive_reason: string | null;
          archived_at: string | null;
          archived_by: string | null;
          branch_code: string;
          created_at: string;
          created_by: string | null;
          employment_category: string | null;
          employment_status: string;
          employment_status_effective_on: string | null;
          employment_status_note: string | null;
          employment_status_reason: string | null;
          employment_status_version: number;
          full_name: string;
          id: string;
          is_active: boolean;
          merge_reason: string | null;
          merged_at: string | null;
          merged_into_employee_id: string | null;
          npp: string | null;
          organization_unit: string | null;
          position: string | null;
          source_nrk_label: string | null;
          updated_at: string;
          updated_by: string | null;
          verification_note: string | null;
          verification_status: string;
          verified_at: string | null;
          verified_by: string | null;
        };
        Insert: {
          archive_reason?: string | null;
          archived_at?: string | null;
          archived_by?: string | null;
          branch_code?: string;
          created_at?: string;
          created_by?: string | null;
          employment_category?: string | null;
          employment_status?: string;
          employment_status_effective_on?: string | null;
          employment_status_note?: string | null;
          employment_status_reason?: string | null;
          employment_status_version?: number;
          full_name: string;
          id?: string;
          is_active?: boolean;
          merge_reason?: string | null;
          merged_at?: string | null;
          merged_into_employee_id?: string | null;
          npp?: string | null;
          organization_unit?: string | null;
          position?: string | null;
          source_nrk_label?: string | null;
          updated_at?: string;
          updated_by?: string | null;
          verification_note?: string | null;
          verification_status?: string;
          verified_at?: string | null;
          verified_by?: string | null;
        };
        Update: {
          archive_reason?: string | null;
          archived_at?: string | null;
          archived_by?: string | null;
          branch_code?: string;
          created_at?: string;
          created_by?: string | null;
          employment_category?: string | null;
          employment_status?: string;
          employment_status_effective_on?: string | null;
          employment_status_note?: string | null;
          employment_status_reason?: string | null;
          employment_status_version?: number;
          full_name?: string;
          id?: string;
          is_active?: boolean;
          merge_reason?: string | null;
          merged_at?: string | null;
          merged_into_employee_id?: string | null;
          npp?: string | null;
          organization_unit?: string | null;
          position?: string | null;
          source_nrk_label?: string | null;
          updated_at?: string;
          updated_by?: string | null;
          verification_note?: string | null;
          verification_status?: string;
          verified_at?: string | null;
          verified_by?: string | null;
        };
        Relationships: [
          {
            foreignKeyName: "employee_directory_archived_by_fkey";
            columns: ["archived_by"];
            isOneToOne: false;
            referencedRelation: "profile_identity_records";
            referencedColumns: ["id"];
          },
          {
            foreignKeyName: "employee_directory_archived_by_fkey";
            columns: ["archived_by"];
            isOneToOne: false;
            referencedRelation: "profiles";
            referencedColumns: ["id"];
          },
          {
            foreignKeyName: "employee_directory_branch_code_fkey";
            columns: ["branch_code"];
            isOneToOne: false;
            referencedRelation: "branches";
            referencedColumns: ["code"];
          },
          {
            foreignKeyName: "employee_directory_merged_into_employee_id_branch_code_fkey";
            columns: ["merged_into_employee_id", "branch_code"];
            isOneToOne: false;
            referencedRelation: "employee_directory";
            referencedColumns: ["id", "branch_code"];
          },
          {
            foreignKeyName: "employee_directory_merged_into_employee_id_branch_code_fkey";
            columns: ["merged_into_employee_id", "branch_code"];
            isOneToOne: false;
            referencedRelation: "employee_directory_records";
            referencedColumns: ["id", "branch_code"];
          },
          {
            foreignKeyName: "employee_directory_verified_by_fkey";
            columns: ["verified_by"];
            isOneToOne: false;
            referencedRelation: "profile_identity_records";
            referencedColumns: ["id"];
          },
          {
            foreignKeyName: "employee_directory_verified_by_fkey";
            columns: ["verified_by"];
            isOneToOne: false;
            referencedRelation: "profiles";
            referencedColumns: ["id"];
          },
        ];
      };
      employee_portfolio_assignments: {
        Row: {
          approved_at: string | null;
          approved_by: string | null;
          assignment_type: string;
          branch_code: string;
          created_at: string;
          created_by: string | null;
          effective_from: string;
          effective_until: string | null;
          employee_id: string;
          id: string;
          is_active: boolean;
          portfolio_id: string;
          updated_at: string;
          updated_by: string | null;
          verification_note: string | null;
          verification_status: string;
        };
        Insert: {
          approved_at?: string | null;
          approved_by?: string | null;
          assignment_type: string;
          branch_code?: string;
          created_at?: string;
          created_by?: string | null;
          effective_from?: string;
          effective_until?: string | null;
          employee_id: string;
          id?: string;
          is_active?: boolean;
          portfolio_id: string;
          updated_at?: string;
          updated_by?: string | null;
          verification_note?: string | null;
          verification_status?: string;
        };
        Update: {
          approved_at?: string | null;
          approved_by?: string | null;
          assignment_type?: string;
          branch_code?: string;
          created_at?: string;
          created_by?: string | null;
          effective_from?: string;
          effective_until?: string | null;
          employee_id?: string;
          id?: string;
          is_active?: boolean;
          portfolio_id?: string;
          updated_at?: string;
          updated_by?: string | null;
          verification_note?: string | null;
          verification_status?: string;
        };
        Relationships: [
          {
            foreignKeyName: "employee_portfolio_assignments_approved_by_fkey";
            columns: ["approved_by"];
            isOneToOne: false;
            referencedRelation: "profile_identity_records";
            referencedColumns: ["id"];
          },
          {
            foreignKeyName: "employee_portfolio_assignments_approved_by_fkey";
            columns: ["approved_by"];
            isOneToOne: false;
            referencedRelation: "profiles";
            referencedColumns: ["id"];
          },
          {
            foreignKeyName: "employee_portfolio_assignments_branch_code_fkey";
            columns: ["branch_code"];
            isOneToOne: false;
            referencedRelation: "branches";
            referencedColumns: ["code"];
          },
          {
            foreignKeyName: "employee_portfolio_assignments_employee_id_branch_code_fkey";
            columns: ["employee_id", "branch_code"];
            isOneToOne: false;
            referencedRelation: "employee_directory";
            referencedColumns: ["id", "branch_code"];
          },
          {
            foreignKeyName: "employee_portfolio_assignments_employee_id_branch_code_fkey";
            columns: ["employee_id", "branch_code"];
            isOneToOne: false;
            referencedRelation: "employee_directory_records";
            referencedColumns: ["id", "branch_code"];
          },
          {
            foreignKeyName: "employee_portfolio_assignments_portfolio_id_branch_code_fkey";
            columns: ["portfolio_id", "branch_code"];
            isOneToOne: false;
            referencedRelation: "portfolio_pic_records";
            referencedColumns: ["id", "branch_code"];
          },
          {
            foreignKeyName: "employee_portfolio_assignments_portfolio_id_branch_code_fkey";
            columns: ["portfolio_id", "branch_code"];
            isOneToOne: false;
            referencedRelation: "portfolios";
            referencedColumns: ["id", "branch_code"];
          },
        ];
      };
      employee_status_events: {
        Row: {
          actor_id: string | null;
          branch_code: string;
          created_at: string;
          effective_on: string;
          employee_id: string;
          id: string;
          new_status: string;
          notes: string;
          previous_status: string;
          reason: string;
        };
        Insert: {
          actor_id?: string | null;
          branch_code: string;
          created_at?: string;
          effective_on: string;
          employee_id: string;
          id?: string;
          new_status: string;
          notes: string;
          previous_status: string;
          reason: string;
        };
        Update: {
          actor_id?: string | null;
          branch_code?: string;
          created_at?: string;
          effective_on?: string;
          employee_id?: string;
          id?: string;
          new_status?: string;
          notes?: string;
          previous_status?: string;
          reason?: string;
        };
        Relationships: [
          {
            foreignKeyName: "employee_status_events_actor_id_fkey";
            columns: ["actor_id"];
            isOneToOne: false;
            referencedRelation: "profile_identity_records";
            referencedColumns: ["id"];
          },
          {
            foreignKeyName: "employee_status_events_actor_id_fkey";
            columns: ["actor_id"];
            isOneToOne: false;
            referencedRelation: "profiles";
            referencedColumns: ["id"];
          },
          {
            foreignKeyName: "employee_status_events_branch_code_fkey";
            columns: ["branch_code"];
            isOneToOne: false;
            referencedRelation: "branches";
            referencedColumns: ["code"];
          },
          {
            foreignKeyName: "employee_status_events_employee_id_branch_code_fkey";
            columns: ["employee_id", "branch_code"];
            isOneToOne: false;
            referencedRelation: "employee_directory";
            referencedColumns: ["id", "branch_code"];
          },
          {
            foreignKeyName: "employee_status_events_employee_id_branch_code_fkey";
            columns: ["employee_id", "branch_code"];
            isOneToOne: false;
            referencedRelation: "employee_directory_records";
            referencedColumns: ["id", "branch_code"];
          },
        ];
      };
      equipment: {
        Row: {
          measurement_ranges: Json | null;
          asset_id: string | null;
          branch_code: string;
          brand: string | null;
          client_id: string | null;
          color: string | null;
          created_at: string;
          created_by: string | null;
          id: string;
          is_active: boolean;
          item_condition: string | null;
          item_status: string | null;
          location: string | null;
          measurement_range: string | null;
          model: string | null;
          name: string;
          notes: string | null;
          ownership: string;
          portfolio_id: string | null;
          responsibility_override_reason: string | null;
          responsible_coordinator_assignment_id: string | null;
          responsible_employee_id: string | null;
          serial: string | null;
          specification_size: string | null;
          tag: string | null;
          unit: string | null;
          updated_at: string;
          updated_by: string | null;
          verification_status: string;
          verified_at: string | null;
          verified_by: string | null;
        };
        Insert: {
          measurement_ranges?: Json | null;
          asset_id?: string | null;
          branch_code?: string;
          brand?: string | null;
          client_id?: string | null;
          color?: string | null;
          created_at?: string;
          created_by?: string | null;
          id?: string;
          is_active?: boolean;
          item_condition?: string | null;
          item_status?: string | null;
          location?: string | null;
          measurement_range?: string | null;
          model?: string | null;
          name: string;
          notes?: string | null;
          ownership?: string;
          portfolio_id?: string | null;
          responsibility_override_reason?: string | null;
          responsible_coordinator_assignment_id?: string | null;
          responsible_employee_id?: string | null;
          serial?: string | null;
          specification_size?: string | null;
          tag?: string | null;
          unit?: string | null;
          updated_at?: string;
          updated_by?: string | null;
          verification_status?: string;
          verified_at?: string | null;
          verified_by?: string | null;
        };
        Update: {
          measurement_ranges?: Json | null;
          asset_id?: string | null;
          branch_code?: string;
          brand?: string | null;
          client_id?: string | null;
          color?: string | null;
          created_at?: string;
          created_by?: string | null;
          id?: string;
          is_active?: boolean;
          item_condition?: string | null;
          item_status?: string | null;
          location?: string | null;
          measurement_range?: string | null;
          model?: string | null;
          name?: string;
          notes?: string | null;
          ownership?: string;
          portfolio_id?: string | null;
          responsibility_override_reason?: string | null;
          responsible_coordinator_assignment_id?: string | null;
          responsible_employee_id?: string | null;
          serial?: string | null;
          specification_size?: string | null;
          tag?: string | null;
          unit?: string | null;
          updated_at?: string;
          updated_by?: string | null;
          verification_status?: string;
          verified_at?: string | null;
          verified_by?: string | null;
        };
        Relationships: [
          {
            foreignKeyName: "equipment_branch_code_fkey";
            columns: ["branch_code"];
            isOneToOne: false;
            referencedRelation: "branches";
            referencedColumns: ["code"];
          },
          {
            foreignKeyName: "equipment_client_id_branch_code_fkey";
            columns: ["client_id", "branch_code"];
            isOneToOne: false;
            referencedRelation: "clients";
            referencedColumns: ["id", "branch_code"];
          },
          {
            foreignKeyName: "equipment_portfolio_id_branch_code_fkey";
            columns: ["portfolio_id", "branch_code"];
            isOneToOne: false;
            referencedRelation: "portfolio_pic_records";
            referencedColumns: ["id", "branch_code"];
          },
          {
            foreignKeyName: "equipment_portfolio_id_branch_code_fkey";
            columns: ["portfolio_id", "branch_code"];
            isOneToOne: false;
            referencedRelation: "portfolios";
            referencedColumns: ["id", "branch_code"];
          },
          {
            foreignKeyName: "equipment_responsible_coordinator_assignment_id_fkey";
            columns: ["responsible_coordinator_assignment_id"];
            isOneToOne: false;
            referencedRelation: "portfolio_coordinators";
            referencedColumns: ["id"];
          },
          {
            foreignKeyName: "equipment_responsible_employee_id_branch_code_fkey";
            columns: ["responsible_employee_id", "branch_code"];
            isOneToOne: false;
            referencedRelation: "employee_directory";
            referencedColumns: ["id", "branch_code"];
          },
          {
            foreignKeyName: "equipment_responsible_employee_id_branch_code_fkey";
            columns: ["responsible_employee_id", "branch_code"];
            isOneToOne: false;
            referencedRelation: "employee_directory_records";
            referencedColumns: ["id", "branch_code"];
          },
          {
            foreignKeyName: "equipment_verified_by_fkey";
            columns: ["verified_by"];
            isOneToOne: false;
            referencedRelation: "profile_identity_records";
            referencedColumns: ["id"];
          },
          {
            foreignKeyName: "equipment_verified_by_fkey";
            columns: ["verified_by"];
            isOneToOne: false;
            referencedRelation: "profiles";
            referencedColumns: ["id"];
          },
        ];
      };
      import_batches: {
        Row: {
          branch_code: string;
          created_at: string;
          created_by: string | null;
          domain: string;
          file_bytes: number;
          file_hash: string;
          filename: string;
          id: string;
          is_example: boolean;
          source_count: number;
          source_note: string | null;
        };
        Insert: {
          branch_code: string;
          created_at?: string;
          created_by?: string | null;
          domain: string;
          file_bytes: number;
          file_hash: string;
          filename: string;
          id?: string;
          is_example?: boolean;
          source_count: number;
          source_note?: string | null;
        };
        Update: {
          branch_code?: string;
          created_at?: string;
          created_by?: string | null;
          domain?: string;
          file_bytes?: number;
          file_hash?: string;
          filename?: string;
          id?: string;
          is_example?: boolean;
          source_count?: number;
          source_note?: string | null;
        };
        Relationships: [
          {
            foreignKeyName: "import_batches_branch_code_fkey";
            columns: ["branch_code"];
            isOneToOne: false;
            referencedRelation: "branches";
            referencedColumns: ["code"];
          },
        ];
      };
      import_rows: {
        Row: {
          batch_id: string;
          branch_code: string;
          committed_record_id: string | null;
          created_at: string;
          decision: string;
          id: string;
          issues: Json;
          normalized_values: Json;
          raw_values: Json;
          review_note: string | null;
          review_status: string;
          reviewed_at: string | null;
          reviewed_by: string | null;
          source_row: number;
          source_sheet: string;
        };
        Insert: {
          batch_id: string;
          branch_code: string;
          committed_record_id?: string | null;
          created_at?: string;
          decision?: string;
          id?: string;
          issues?: Json;
          normalized_values: Json;
          raw_values: Json;
          review_note?: string | null;
          review_status?: string;
          reviewed_at?: string | null;
          reviewed_by?: string | null;
          source_row: number;
          source_sheet: string;
        };
        Update: {
          batch_id?: string;
          branch_code?: string;
          committed_record_id?: string | null;
          created_at?: string;
          decision?: string;
          id?: string;
          issues?: Json;
          normalized_values?: Json;
          raw_values?: Json;
          review_note?: string | null;
          review_status?: string;
          reviewed_at?: string | null;
          reviewed_by?: string | null;
          source_row?: number;
          source_sheet?: string;
        };
        Relationships: [
          {
            foreignKeyName: "import_rows_batch_id_branch_code_fkey";
            columns: ["batch_id", "branch_code"];
            isOneToOne: false;
            referencedRelation: "import_batches";
            referencedColumns: ["id", "branch_code"];
          },
          {
            foreignKeyName: "import_rows_branch_code_fkey";
            columns: ["branch_code"];
            isOneToOne: false;
            referencedRelation: "branches";
            referencedColumns: ["code"];
          },
        ];
      };
      marketing_contacts: {
        Row: {
          branch_code: string;
          created_at: string;
          full_name: string;
          id: string;
          is_active: boolean;
        };
        Insert: {
          branch_code: string;
          created_at?: string;
          full_name: string;
          id?: string;
          is_active?: boolean;
        };
        Update: {
          branch_code?: string;
          created_at?: string;
          full_name?: string;
          id?: string;
          is_active?: boolean;
        };
        Relationships: [
          {
            foreignKeyName: "marketing_contacts_branch_code_fkey";
            columns: ["branch_code"];
            isOneToOne: false;
            referencedRelation: "branches";
            referencedColumns: ["code"];
          },
        ];
      };
      operational_coordinators: {
        Row: {
          branch_code: string;
          coverage: string | null;
          created_at: string;
          created_by: string | null;
          email: string | null;
          full_name: string;
          id: string;
          is_active: boolean;
          notes: string | null;
          updated_at: string;
          updated_by: string | null;
          whatsapp: string | null;
        };
        Insert: {
          branch_code: string;
          coverage?: string | null;
          created_at?: string;
          created_by?: string | null;
          email?: string | null;
          full_name: string;
          id?: string;
          is_active?: boolean;
          notes?: string | null;
          updated_at?: string;
          updated_by?: string | null;
          whatsapp?: string | null;
        };
        Update: {
          branch_code?: string;
          coverage?: string | null;
          created_at?: string;
          created_by?: string | null;
          email?: string | null;
          full_name?: string;
          id?: string;
          is_active?: boolean;
          notes?: string | null;
          updated_at?: string;
          updated_by?: string | null;
          whatsapp?: string | null;
        };
        Relationships: [
          {
            foreignKeyName: "operational_coordinators_branch_code_fkey";
            columns: ["branch_code"];
            isOneToOne: false;
            referencedRelation: "branches";
            referencedColumns: ["code"];
          },
        ];
      };
      operational_documents: {
        Row: {
          branch_code: string;
          created_at: string;
          created_by: string;
          domain: string;
          file_bytes: number;
          id: string;
          kind: string;
          object_path: string;
          original_name: string;
          record_id: string;
        };
        Insert: {
          branch_code: string;
          created_at?: string;
          created_by?: string;
          domain: string;
          file_bytes: number;
          id?: string;
          kind: string;
          object_path: string;
          original_name: string;
          record_id: string;
        };
        Update: {
          branch_code?: string;
          created_at?: string;
          created_by?: string;
          domain?: string;
          file_bytes?: number;
          id?: string;
          kind?: string;
          object_path?: string;
          original_name?: string;
          record_id?: string;
        };
        Relationships: [
          {
            foreignKeyName: "operational_documents_branch_code_fkey";
            columns: ["branch_code"];
            isOneToOne: false;
            referencedRelation: "branches";
            referencedColumns: ["code"];
          },
        ];
      };
      personnel_certificate_services: {
        Row: {
          branch_code: string;
          created_at: string;
          created_by: string | null;
          id: string;
          personnel_certificate_id: string;
          service_type_id: string;
          updated_at: string;
          updated_by: string | null;
        };
        Insert: {
          branch_code?: string;
          created_at?: string;
          created_by?: string | null;
          id?: string;
          personnel_certificate_id: string;
          service_type_id: string;
          updated_at?: string;
          updated_by?: string | null;
        };
        Update: {
          branch_code?: string;
          created_at?: string;
          created_by?: string | null;
          id?: string;
          personnel_certificate_id?: string;
          service_type_id?: string;
          updated_at?: string;
          updated_by?: string | null;
        };
        Relationships: [
          {
            foreignKeyName: "personnel_certificate_service_personnel_certificate_id_bra_fkey";
            columns: ["personnel_certificate_id", "branch_code"];
            isOneToOne: false;
            referencedRelation: "personnel_certificate_portfolios";
            referencedColumns: ["id", "branch_code"];
          },
          {
            foreignKeyName: "personnel_certificate_service_personnel_certificate_id_bra_fkey";
            columns: ["personnel_certificate_id", "branch_code"];
            isOneToOne: false;
            referencedRelation: "personnel_certificate_records";
            referencedColumns: ["id", "branch_code"];
          },
          {
            foreignKeyName: "personnel_certificate_service_personnel_certificate_id_bra_fkey";
            columns: ["personnel_certificate_id", "branch_code"];
            isOneToOne: false;
            referencedRelation: "personnel_certificates";
            referencedColumns: ["id", "branch_code"];
          },
          {
            foreignKeyName: "personnel_certificate_services_branch_code_fkey";
            columns: ["branch_code"];
            isOneToOne: false;
            referencedRelation: "branches";
            referencedColumns: ["code"];
          },
          {
            foreignKeyName: "personnel_certificate_services_service_type_id_branch_code_fkey";
            columns: ["service_type_id", "branch_code"];
            isOneToOne: false;
            referencedRelation: "service_types";
            referencedColumns: ["id", "branch_code"];
          },
        ];
      };
      personnel_certificates: {
        Row: {
          branch_code: string;
          certificate_number: string | null;
          certificate_type_id: string;
          created_at: string;
          created_by: string | null;
          employee_id: string;
          expiry_date: string | null;
          id: string;
          interval_months: number | null;
          is_active: boolean;
          issue_date: string | null;
          issuer: string | null;
          notes: string | null;
          original_holder_name: string | null;
          original_title: string | null;
          source_folder_url: string | null;
          source_import_row_id: string | null;
          source_provider: string | null;
          updated_at: string;
          updated_by: string | null;
          validity_kind: string;
          verification_note: string | null;
          verification_status: string;
          verified_at: string | null;
          verified_by: string | null;
        };
        Insert: {
          branch_code?: string;
          certificate_number?: string | null;
          certificate_type_id: string;
          created_at?: string;
          created_by?: string | null;
          employee_id: string;
          expiry_date?: string | null;
          id?: string;
          interval_months?: number | null;
          is_active?: boolean;
          issue_date?: string | null;
          issuer?: string | null;
          notes?: string | null;
          original_holder_name?: string | null;
          original_title?: string | null;
          source_folder_url?: string | null;
          source_import_row_id?: string | null;
          source_provider?: string | null;
          updated_at?: string;
          updated_by?: string | null;
          validity_kind?: string;
          verification_note?: string | null;
          verification_status?: string;
          verified_at?: string | null;
          verified_by?: string | null;
        };
        Update: {
          branch_code?: string;
          certificate_number?: string | null;
          certificate_type_id?: string;
          created_at?: string;
          created_by?: string | null;
          employee_id?: string;
          expiry_date?: string | null;
          id?: string;
          interval_months?: number | null;
          is_active?: boolean;
          issue_date?: string | null;
          issuer?: string | null;
          notes?: string | null;
          original_holder_name?: string | null;
          original_title?: string | null;
          source_folder_url?: string | null;
          source_import_row_id?: string | null;
          source_provider?: string | null;
          updated_at?: string;
          updated_by?: string | null;
          validity_kind?: string;
          verification_note?: string | null;
          verification_status?: string;
          verified_at?: string | null;
          verified_by?: string | null;
        };
        Relationships: [
          {
            foreignKeyName: "personnel_certificates_branch_code_fkey";
            columns: ["branch_code"];
            isOneToOne: false;
            referencedRelation: "branches";
            referencedColumns: ["code"];
          },
          {
            foreignKeyName: "personnel_certificates_certificate_type_id_branch_code_fkey";
            columns: ["certificate_type_id", "branch_code"];
            isOneToOne: false;
            referencedRelation: "certificate_types";
            referencedColumns: ["id", "branch_code"];
          },
          {
            foreignKeyName: "personnel_certificates_employee_id_branch_code_fkey";
            columns: ["employee_id", "branch_code"];
            isOneToOne: false;
            referencedRelation: "employee_directory";
            referencedColumns: ["id", "branch_code"];
          },
          {
            foreignKeyName: "personnel_certificates_employee_id_branch_code_fkey";
            columns: ["employee_id", "branch_code"];
            isOneToOne: false;
            referencedRelation: "employee_directory_records";
            referencedColumns: ["id", "branch_code"];
          },
          {
            foreignKeyName: "personnel_certificates_source_import_row_id_fkey";
            columns: ["source_import_row_id"];
            isOneToOne: true;
            referencedRelation: "import_rows";
            referencedColumns: ["id"];
          },
          {
            foreignKeyName: "personnel_certificates_verified_by_fkey";
            columns: ["verified_by"];
            isOneToOne: false;
            referencedRelation: "profile_identity_records";
            referencedColumns: ["id"];
          },
          {
            foreignKeyName: "personnel_certificates_verified_by_fkey";
            columns: ["verified_by"];
            isOneToOne: false;
            referencedRelation: "profiles";
            referencedColumns: ["id"];
          },
        ];
      };
      personnel_correction_requests: {
        Row: {
          branch_code: string;
          certificate_id: string;
          created_at: string;
          created_by: string;
          id: string;
          message: string;
        };
        Insert: {
          branch_code: string;
          certificate_id: string;
          created_at?: string;
          created_by?: string;
          id?: string;
          message: string;
        };
        Update: {
          branch_code?: string;
          certificate_id?: string;
          created_at?: string;
          created_by?: string;
          id?: string;
          message?: string;
        };
        Relationships: [
          {
            foreignKeyName: "personnel_correction_requests_branch_code_fkey";
            columns: ["branch_code"];
            isOneToOne: false;
            referencedRelation: "branches";
            referencedColumns: ["code"];
          },
          {
            foreignKeyName: "personnel_correction_requests_certificate_id_fkey";
            columns: ["certificate_id"];
            isOneToOne: false;
            referencedRelation: "personnel_certificate_portfolios";
            referencedColumns: ["id"];
          },
          {
            foreignKeyName: "personnel_correction_requests_certificate_id_fkey";
            columns: ["certificate_id"];
            isOneToOne: false;
            referencedRelation: "personnel_certificate_records";
            referencedColumns: ["id"];
          },
          {
            foreignKeyName: "personnel_correction_requests_certificate_id_fkey";
            columns: ["certificate_id"];
            isOneToOne: false;
            referencedRelation: "personnel_certificates";
            referencedColumns: ["id"];
          },
        ];
      };
      personnel_renewal_cases: {
        Row: {
          branch_code: string;
          certificate_id: string;
          cleanup_reason: string | null;
          created_at: string;
          created_by: string | null;
          history_deleted_at: string | null;
          history_deleted_by: string | null;
          id: string;
          notes: string;
          replacement_certificate_id: string | null;
          status: string;
          updated_at: string;
          updated_by: string | null;
          version: number;
        };
        Insert: {
          branch_code: string;
          certificate_id: string;
          cleanup_reason?: string | null;
          created_at?: string;
          created_by?: string | null;
          history_deleted_at?: string | null;
          history_deleted_by?: string | null;
          id?: string;
          notes?: string;
          replacement_certificate_id?: string | null;
          status?: string;
          updated_at?: string;
          updated_by?: string | null;
          version?: number;
        };
        Update: {
          branch_code?: string;
          certificate_id?: string;
          cleanup_reason?: string | null;
          created_at?: string;
          created_by?: string | null;
          history_deleted_at?: string | null;
          history_deleted_by?: string | null;
          id?: string;
          notes?: string;
          replacement_certificate_id?: string | null;
          status?: string;
          updated_at?: string;
          updated_by?: string | null;
          version?: number;
        };
        Relationships: [
          {
            foreignKeyName: "personnel_renewal_cases_branch_code_fkey";
            columns: ["branch_code"];
            isOneToOne: false;
            referencedRelation: "branches";
            referencedColumns: ["code"];
          },
          {
            foreignKeyName: "personnel_renewal_cases_certificate_id_fkey";
            columns: ["certificate_id"];
            isOneToOne: false;
            referencedRelation: "personnel_certificate_portfolios";
            referencedColumns: ["id"];
          },
          {
            foreignKeyName: "personnel_renewal_cases_certificate_id_fkey";
            columns: ["certificate_id"];
            isOneToOne: false;
            referencedRelation: "personnel_certificate_records";
            referencedColumns: ["id"];
          },
          {
            foreignKeyName: "personnel_renewal_cases_certificate_id_fkey";
            columns: ["certificate_id"];
            isOneToOne: false;
            referencedRelation: "personnel_certificates";
            referencedColumns: ["id"];
          },
          {
            foreignKeyName: "personnel_renewal_cases_history_deleted_by_fkey";
            columns: ["history_deleted_by"];
            isOneToOne: false;
            referencedRelation: "profile_identity_records";
            referencedColumns: ["id"];
          },
          {
            foreignKeyName: "personnel_renewal_cases_history_deleted_by_fkey";
            columns: ["history_deleted_by"];
            isOneToOne: false;
            referencedRelation: "profiles";
            referencedColumns: ["id"];
          },
          {
            foreignKeyName: "personnel_renewal_cases_replacement_certificate_id_fkey";
            columns: ["replacement_certificate_id"];
            isOneToOne: false;
            referencedRelation: "personnel_certificate_portfolios";
            referencedColumns: ["id"];
          },
          {
            foreignKeyName: "personnel_renewal_cases_replacement_certificate_id_fkey";
            columns: ["replacement_certificate_id"];
            isOneToOne: false;
            referencedRelation: "personnel_certificate_records";
            referencedColumns: ["id"];
          },
          {
            foreignKeyName: "personnel_renewal_cases_replacement_certificate_id_fkey";
            columns: ["replacement_certificate_id"];
            isOneToOne: false;
            referencedRelation: "personnel_certificates";
            referencedColumns: ["id"];
          },
        ];
      };
      personnel_renewal_events: {
        Row: {
          actor_id: string | null;
          branch_code: string;
          case_id: string;
          created_at: string;
          holder_delivery_available: boolean;
          id: string;
          new_status: string;
          notes: string;
          previous_status: string | null;
          updated_at: string;
        };
        Insert: {
          actor_id?: string | null;
          branch_code: string;
          case_id: string;
          created_at?: string;
          holder_delivery_available?: boolean;
          id?: string;
          new_status: string;
          notes: string;
          previous_status?: string | null;
          updated_at?: string;
        };
        Update: {
          actor_id?: string | null;
          branch_code?: string;
          case_id?: string;
          created_at?: string;
          holder_delivery_available?: boolean;
          id?: string;
          new_status?: string;
          notes?: string;
          previous_status?: string | null;
          updated_at?: string;
        };
        Relationships: [
          {
            foreignKeyName: "personnel_renewal_events_branch_code_fkey";
            columns: ["branch_code"];
            isOneToOne: false;
            referencedRelation: "branches";
            referencedColumns: ["code"];
          },
          {
            foreignKeyName: "personnel_renewal_events_case_id_fkey";
            columns: ["case_id"];
            isOneToOne: false;
            referencedRelation: "personnel_renewal_cases";
            referencedColumns: ["id"];
          },
        ];
      };
      portfolio_aliases: {
        Row: {
          alias: string;
          branch_code: string;
          created_at: string;
          created_by: string | null;
          id: string;
          is_active: boolean;
          portfolio_id: string;
          updated_at: string;
          updated_by: string | null;
          verification_note: string | null;
          verification_status: string;
          verified_at: string | null;
          verified_by: string | null;
        };
        Insert: {
          alias: string;
          branch_code?: string;
          created_at?: string;
          created_by?: string | null;
          id?: string;
          is_active?: boolean;
          portfolio_id: string;
          updated_at?: string;
          updated_by?: string | null;
          verification_note?: string | null;
          verification_status?: string;
          verified_at?: string | null;
          verified_by?: string | null;
        };
        Update: {
          alias?: string;
          branch_code?: string;
          created_at?: string;
          created_by?: string | null;
          id?: string;
          is_active?: boolean;
          portfolio_id?: string;
          updated_at?: string;
          updated_by?: string | null;
          verification_note?: string | null;
          verification_status?: string;
          verified_at?: string | null;
          verified_by?: string | null;
        };
        Relationships: [
          {
            foreignKeyName: "portfolio_aliases_branch_code_fkey";
            columns: ["branch_code"];
            isOneToOne: false;
            referencedRelation: "branches";
            referencedColumns: ["code"];
          },
          {
            foreignKeyName: "portfolio_aliases_portfolio_id_branch_code_fkey";
            columns: ["portfolio_id", "branch_code"];
            isOneToOne: false;
            referencedRelation: "portfolio_pic_records";
            referencedColumns: ["id", "branch_code"];
          },
          {
            foreignKeyName: "portfolio_aliases_portfolio_id_branch_code_fkey";
            columns: ["portfolio_id", "branch_code"];
            isOneToOne: false;
            referencedRelation: "portfolios";
            referencedColumns: ["id", "branch_code"];
          },
          {
            foreignKeyName: "portfolio_aliases_verified_by_fkey";
            columns: ["verified_by"];
            isOneToOne: false;
            referencedRelation: "profile_identity_records";
            referencedColumns: ["id"];
          },
          {
            foreignKeyName: "portfolio_aliases_verified_by_fkey";
            columns: ["verified_by"];
            isOneToOne: false;
            referencedRelation: "profiles";
            referencedColumns: ["id"];
          },
        ];
      };
      portfolio_coordinators: {
        Row: {
          branch_code: string;
          coordinator_id: string;
          created_at: string;
          created_by: string | null;
          effective_from: string;
          effective_until: string | null;
          employee_id: string | null;
          id: string;
          is_active: boolean;
          notes: string | null;
          portfolio_id: string;
          updated_at: string;
          updated_by: string | null;
        };
        Insert: {
          branch_code: string;
          coordinator_id: string;
          created_at?: string;
          created_by?: string | null;
          effective_from?: string;
          effective_until?: string | null;
          employee_id?: string | null;
          id?: string;
          is_active?: boolean;
          notes?: string | null;
          portfolio_id: string;
          updated_at?: string;
          updated_by?: string | null;
        };
        Update: {
          branch_code?: string;
          coordinator_id?: string;
          created_at?: string;
          created_by?: string | null;
          effective_from?: string;
          effective_until?: string | null;
          employee_id?: string | null;
          id?: string;
          is_active?: boolean;
          notes?: string | null;
          portfolio_id?: string;
          updated_at?: string;
          updated_by?: string | null;
        };
        Relationships: [
          {
            foreignKeyName: "portfolio_coordinators_branch_code_fkey";
            columns: ["branch_code"];
            isOneToOne: false;
            referencedRelation: "branches";
            referencedColumns: ["code"];
          },
          {
            foreignKeyName: "portfolio_coordinators_coordinator_id_fkey";
            columns: ["coordinator_id"];
            isOneToOne: false;
            referencedRelation: "operational_coordinators";
            referencedColumns: ["id"];
          },
          {
            foreignKeyName: "portfolio_coordinators_employee_id_branch_code_fkey";
            columns: ["employee_id", "branch_code"];
            isOneToOne: false;
            referencedRelation: "employee_directory";
            referencedColumns: ["id", "branch_code"];
          },
          {
            foreignKeyName: "portfolio_coordinators_employee_id_branch_code_fkey";
            columns: ["employee_id", "branch_code"];
            isOneToOne: false;
            referencedRelation: "employee_directory_records";
            referencedColumns: ["id", "branch_code"];
          },
          {
            foreignKeyName: "portfolio_coordinators_portfolio_id_branch_code_fkey";
            columns: ["portfolio_id", "branch_code"];
            isOneToOne: false;
            referencedRelation: "portfolio_pic_records";
            referencedColumns: ["id", "branch_code"];
          },
          {
            foreignKeyName: "portfolio_coordinators_portfolio_id_branch_code_fkey";
            columns: ["portfolio_id", "branch_code"];
            isOneToOne: false;
            referencedRelation: "portfolios";
            referencedColumns: ["id", "branch_code"];
          },
        ];
      };
      portfolios: {
        Row: {
          branch_code: string;
          code: string;
          created_at: string;
          created_by: string | null;
          id: string;
          is_active: boolean;
          marketing_contact_id: string | null;
          name: string;
          updated_at: string;
          updated_by: string | null;
        };
        Insert: {
          branch_code?: string;
          code: string;
          created_at?: string;
          created_by?: string | null;
          id?: string;
          is_active?: boolean;
          marketing_contact_id?: string | null;
          name: string;
          updated_at?: string;
          updated_by?: string | null;
        };
        Update: {
          branch_code?: string;
          code?: string;
          created_at?: string;
          created_by?: string | null;
          id?: string;
          is_active?: boolean;
          marketing_contact_id?: string | null;
          name?: string;
          updated_at?: string;
          updated_by?: string | null;
        };
        Relationships: [
          {
            foreignKeyName: "portfolios_branch_code_fkey";
            columns: ["branch_code"];
            isOneToOne: false;
            referencedRelation: "branches";
            referencedColumns: ["code"];
          },
          {
            foreignKeyName: "portfolios_marketing_contact_branch_fk";
            columns: ["marketing_contact_id", "branch_code"];
            isOneToOne: false;
            referencedRelation: "marketing_contacts";
            referencedColumns: ["id", "branch_code"];
          },
        ];
      };
      profiles: {
        Row: {
          activated_at: string | null;
          activated_by: string | null;
          branch_code: string;
          created_at: string;
          created_by: string | null;
          display_name: string | null;
          email: string | null;
          employee_id: string | null;
          full_name: string | null;
          id: string;
          is_active: boolean;
          retired_at: string | null;
          retirement_reason: string | null;
          role_code: string;
          updated_at: string;
          updated_by: string | null;
          whatsapp: string | null;
        };
        Insert: {
          activated_at?: string | null;
          activated_by?: string | null;
          branch_code: string;
          created_at?: string;
          created_by?: string | null;
          display_name?: string | null;
          email?: string | null;
          employee_id?: string | null;
          full_name?: string | null;
          id: string;
          is_active?: boolean;
          retired_at?: string | null;
          retirement_reason?: string | null;
          role_code?: string;
          updated_at?: string;
          updated_by?: string | null;
          whatsapp?: string | null;
        };
        Update: {
          activated_at?: string | null;
          activated_by?: string | null;
          branch_code?: string;
          created_at?: string;
          created_by?: string | null;
          display_name?: string | null;
          email?: string | null;
          employee_id?: string | null;
          full_name?: string | null;
          id?: string;
          is_active?: boolean;
          retired_at?: string | null;
          retirement_reason?: string | null;
          role_code?: string;
          updated_at?: string;
          updated_by?: string | null;
          whatsapp?: string | null;
        };
        Relationships: [
          {
            foreignKeyName: "profiles_branch_code_fkey";
            columns: ["branch_code"];
            isOneToOne: false;
            referencedRelation: "branches";
            referencedColumns: ["code"];
          },
          {
            foreignKeyName: "profiles_employee_branch_fk";
            columns: ["employee_id", "branch_code"];
            isOneToOne: false;
            referencedRelation: "employee_directory";
            referencedColumns: ["id", "branch_code"];
          },
          {
            foreignKeyName: "profiles_employee_branch_fk";
            columns: ["employee_id", "branch_code"];
            isOneToOne: false;
            referencedRelation: "employee_directory_records";
            referencedColumns: ["id", "branch_code"];
          },
          {
            foreignKeyName: "profiles_role_code_fkey";
            columns: ["role_code"];
            isOneToOne: false;
            referencedRelation: "roles";
            referencedColumns: ["code"];
          },
        ];
      };
      renewal_communications: {
        Row: {
          branch_code: string;
          certificate_id: string;
          channel: string;
          client_id: string;
          created_at: string;
          created_by: string;
          details: Json;
          document_id: string | null;
          id: string;
          kind: string;
          note: string;
          pic_name: string;
          recipient_email: string | null;
          stage: string;
          subject: string | null;
        };
        Insert: {
          branch_code: string;
          certificate_id: string;
          channel: string;
          client_id: string;
          created_at?: string;
          created_by?: string;
          details?: Json;
          document_id?: string | null;
          id?: string;
          kind: string;
          note: string;
          pic_name: string;
          recipient_email?: string | null;
          stage: string;
          subject?: string | null;
        };
        Update: {
          branch_code?: string;
          certificate_id?: string;
          channel?: string;
          client_id?: string;
          created_at?: string;
          created_by?: string;
          details?: Json;
          document_id?: string | null;
          id?: string;
          kind?: string;
          note?: string;
          pic_name?: string;
          recipient_email?: string | null;
          stage?: string;
          subject?: string | null;
        };
        Relationships: [
          {
            foreignKeyName: "renewal_communications_branch_code_fkey";
            columns: ["branch_code"];
            isOneToOne: false;
            referencedRelation: "branches";
            referencedColumns: ["code"];
          },
          {
            foreignKeyName: "renewal_communications_certificate_id_fkey";
            columns: ["certificate_id"];
            isOneToOne: false;
            referencedRelation: "client_certificate_display_records";
            referencedColumns: ["id"];
          },
          {
            foreignKeyName: "renewal_communications_certificate_id_fkey";
            columns: ["certificate_id"];
            isOneToOne: false;
            referencedRelation: "client_certificate_records";
            referencedColumns: ["id"];
          },
          {
            foreignKeyName: "renewal_communications_certificate_id_fkey";
            columns: ["certificate_id"];
            isOneToOne: false;
            referencedRelation: "client_certificates";
            referencedColumns: ["id"];
          },
          {
            foreignKeyName: "renewal_communications_certificate_id_fkey";
            columns: ["certificate_id"];
            isOneToOne: false;
            referencedRelation: "renewal_board_display_records";
            referencedColumns: ["id"];
          },
          {
            foreignKeyName: "renewal_communications_certificate_id_fkey";
            columns: ["certificate_id"];
            isOneToOne: false;
            referencedRelation: "renewal_board_records";
            referencedColumns: ["id"];
          },
          {
            foreignKeyName: "renewal_communications_client_id_fkey";
            columns: ["client_id"];
            isOneToOne: false;
            referencedRelation: "clients";
            referencedColumns: ["id"];
          },
          {
            foreignKeyName: "renewal_communications_document_id_fkey";
            columns: ["document_id"];
            isOneToOne: false;
            referencedRelation: "operational_documents";
            referencedColumns: ["id"];
          },
        ];
      };
      renewal_events: {
        Row: {
          branch_code: string;
          created_at: string;
          created_by: string;
          document_id: string | null;
          from_stage: string | null;
          id: string;
          note: string;
          opportunity_id: string;
          to_stage: string;
        };
        Insert: {
          branch_code: string;
          created_at?: string;
          created_by: string;
          document_id?: string | null;
          from_stage?: string | null;
          id?: string;
          note: string;
          opportunity_id: string;
          to_stage: string;
        };
        Update: {
          branch_code?: string;
          created_at?: string;
          created_by?: string;
          document_id?: string | null;
          from_stage?: string | null;
          id?: string;
          note?: string;
          opportunity_id?: string;
          to_stage?: string;
        };
        Relationships: [
          {
            foreignKeyName: "renewal_events_branch_code_fkey";
            columns: ["branch_code"];
            isOneToOne: false;
            referencedRelation: "branches";
            referencedColumns: ["code"];
          },
          {
            foreignKeyName: "renewal_events_document_id_fkey";
            columns: ["document_id"];
            isOneToOne: false;
            referencedRelation: "operational_documents";
            referencedColumns: ["id"];
          },
          {
            foreignKeyName: "renewal_events_opportunity_id_fkey";
            columns: ["opportunity_id"];
            isOneToOne: false;
            referencedRelation: "renewal_board_display_records";
            referencedColumns: ["opportunity_id"];
          },
          {
            foreignKeyName: "renewal_events_opportunity_id_fkey";
            columns: ["opportunity_id"];
            isOneToOne: false;
            referencedRelation: "renewal_board_records";
            referencedColumns: ["opportunity_id"];
          },
          {
            foreignKeyName: "renewal_events_opportunity_id_fkey";
            columns: ["opportunity_id"];
            isOneToOne: false;
            referencedRelation: "renewal_opportunities";
            referencedColumns: ["id"];
          },
        ];
      };
      renewal_opportunities: {
        Row: {
          branch_code: string;
          certificate_id: string;
          client_id: string;
          id: string;
          stage: string;
          updated_at: string;
        };
        Insert: {
          branch_code: string;
          certificate_id: string;
          client_id: string;
          id?: string;
          stage?: string;
          updated_at?: string;
        };
        Update: {
          branch_code?: string;
          certificate_id?: string;
          client_id?: string;
          id?: string;
          stage?: string;
          updated_at?: string;
        };
        Relationships: [
          {
            foreignKeyName: "renewal_opportunities_branch_code_fkey";
            columns: ["branch_code"];
            isOneToOne: false;
            referencedRelation: "branches";
            referencedColumns: ["code"];
          },
          {
            foreignKeyName: "renewal_opportunities_certificate_id_fkey";
            columns: ["certificate_id"];
            isOneToOne: true;
            referencedRelation: "client_certificate_display_records";
            referencedColumns: ["id"];
          },
          {
            foreignKeyName: "renewal_opportunities_certificate_id_fkey";
            columns: ["certificate_id"];
            isOneToOne: true;
            referencedRelation: "client_certificate_records";
            referencedColumns: ["id"];
          },
          {
            foreignKeyName: "renewal_opportunities_certificate_id_fkey";
            columns: ["certificate_id"];
            isOneToOne: true;
            referencedRelation: "client_certificates";
            referencedColumns: ["id"];
          },
          {
            foreignKeyName: "renewal_opportunities_certificate_id_fkey";
            columns: ["certificate_id"];
            isOneToOne: true;
            referencedRelation: "renewal_board_display_records";
            referencedColumns: ["id"];
          },
          {
            foreignKeyName: "renewal_opportunities_certificate_id_fkey";
            columns: ["certificate_id"];
            isOneToOne: true;
            referencedRelation: "renewal_board_records";
            referencedColumns: ["id"];
          },
          {
            foreignKeyName: "renewal_opportunities_client_id_branch_code_fkey";
            columns: ["client_id", "branch_code"];
            isOneToOne: false;
            referencedRelation: "clients";
            referencedColumns: ["id", "branch_code"];
          },
        ];
      };
      roles: {
        Row: {
          code: string;
          description: string | null;
          is_active: boolean;
          name: string;
        };
        Insert: {
          code: string;
          description?: string | null;
          is_active?: boolean;
          name: string;
        };
        Update: {
          code?: string;
          description?: string | null;
          is_active?: boolean;
          name?: string;
        };
        Relationships: [];
      };
      service_competency_requirements: {
        Row: {
          branch_code: string;
          certificate_type_id: string;
          created_at: string;
          created_by: string | null;
          id: string;
          is_active: boolean;
          requirement_note: string;
          service_type_id: string;
          updated_at: string;
          updated_by: string | null;
          verification_note: string | null;
          verification_status: string;
          verified_at: string | null;
          verified_by: string | null;
        };
        Insert: {
          branch_code?: string;
          certificate_type_id: string;
          created_at?: string;
          created_by?: string | null;
          id?: string;
          is_active?: boolean;
          requirement_note: string;
          service_type_id: string;
          updated_at?: string;
          updated_by?: string | null;
          verification_note?: string | null;
          verification_status?: string;
          verified_at?: string | null;
          verified_by?: string | null;
        };
        Update: {
          branch_code?: string;
          certificate_type_id?: string;
          created_at?: string;
          created_by?: string | null;
          id?: string;
          is_active?: boolean;
          requirement_note?: string;
          service_type_id?: string;
          updated_at?: string;
          updated_by?: string | null;
          verification_note?: string | null;
          verification_status?: string;
          verified_at?: string | null;
          verified_by?: string | null;
        };
        Relationships: [
          {
            foreignKeyName: "service_competency_requiremen_certificate_type_id_branch_c_fkey";
            columns: ["certificate_type_id", "branch_code"];
            isOneToOne: false;
            referencedRelation: "certificate_types";
            referencedColumns: ["id", "branch_code"];
          },
          {
            foreignKeyName: "service_competency_requirement_service_type_id_branch_code_fkey";
            columns: ["service_type_id", "branch_code"];
            isOneToOne: false;
            referencedRelation: "service_types";
            referencedColumns: ["id", "branch_code"];
          },
          {
            foreignKeyName: "service_competency_requirements_branch_code_fkey";
            columns: ["branch_code"];
            isOneToOne: false;
            referencedRelation: "branches";
            referencedColumns: ["code"];
          },
          {
            foreignKeyName: "service_competency_requirements_verified_by_fkey";
            columns: ["verified_by"];
            isOneToOne: false;
            referencedRelation: "profile_identity_records";
            referencedColumns: ["id"];
          },
          {
            foreignKeyName: "service_competency_requirements_verified_by_fkey";
            columns: ["verified_by"];
            isOneToOne: false;
            referencedRelation: "profiles";
            referencedColumns: ["id"];
          },
        ];
      };
      service_types: {
        Row: {
          branch_code: string;
          code: string;
          created_at: string;
          created_by: string | null;
          id: string;
          is_active: boolean;
          name: string;
          updated_at: string;
          updated_by: string | null;
        };
        Insert: {
          branch_code?: string;
          code: string;
          created_at?: string;
          created_by?: string | null;
          id?: string;
          is_active?: boolean;
          name: string;
          updated_at?: string;
          updated_by?: string | null;
        };
        Update: {
          branch_code?: string;
          code?: string;
          created_at?: string;
          created_by?: string | null;
          id?: string;
          is_active?: boolean;
          name?: string;
          updated_at?: string;
          updated_by?: string | null;
        };
        Relationships: [
          {
            foreignKeyName: "service_types_branch_code_fkey";
            columns: ["branch_code"];
            isOneToOne: false;
            referencedRelation: "branches";
            referencedColumns: ["code"];
          },
        ];
      };
      user_notifications: {
        Row: {
          archived_at: string | null;
          archive_reason: string | null;
          branch_code: string;
          created_at: string;
          event_id: string;
          href: string;
          id: string;
          profile_id: string;
          read_at: string | null;
          title: string;
          updated_at: string;
        };
        Insert: {
          archived_at?: string | null;
          archive_reason?: string | null;
          branch_code: string;
          created_at?: string;
          event_id: string;
          href: string;
          id?: string;
          profile_id: string;
          read_at?: string | null;
          title: string;
          updated_at?: string;
        };
        Update: {
          archived_at?: string | null;
          archive_reason?: string | null;
          branch_code?: string;
          created_at?: string;
          event_id?: string;
          href?: string;
          id?: string;
          profile_id?: string;
          read_at?: string | null;
          title?: string;
          updated_at?: string;
        };
        Relationships: [
          {
            foreignKeyName: "user_notifications_branch_code_fkey";
            columns: ["branch_code"];
            isOneToOne: false;
            referencedRelation: "branches";
            referencedColumns: ["code"];
          },
          {
            foreignKeyName: "user_notifications_profile_id_fkey";
            columns: ["profile_id"];
            isOneToOne: false;
            referencedRelation: "profile_identity_records";
            referencedColumns: ["id"];
          },
          {
            foreignKeyName: "user_notifications_profile_id_fkey";
            columns: ["profile_id"];
            isOneToOne: false;
            referencedRelation: "profiles";
            referencedColumns: ["id"];
          },
        ];
      };
      user_role_assignments: {
        Row: {
          branch_code: string;
          created_at: string;
          created_by: string | null;
          grant_reason: string;
          granted_at: string;
          granted_by: string | null;
          id: string;
          is_active: boolean;
          profile_id: string;
          revoked_at: string | null;
          revoked_by: string | null;
          role_code: string;
          updated_at: string;
          updated_by: string | null;
        };
        Insert: {
          branch_code?: string;
          created_at?: string;
          created_by?: string | null;
          grant_reason: string;
          granted_at?: string;
          granted_by?: string | null;
          id?: string;
          is_active?: boolean;
          profile_id: string;
          revoked_at?: string | null;
          revoked_by?: string | null;
          role_code: string;
          updated_at?: string;
          updated_by?: string | null;
        };
        Update: {
          branch_code?: string;
          created_at?: string;
          created_by?: string | null;
          grant_reason?: string;
          granted_at?: string;
          granted_by?: string | null;
          id?: string;
          is_active?: boolean;
          profile_id?: string;
          revoked_at?: string | null;
          revoked_by?: string | null;
          role_code?: string;
          updated_at?: string;
          updated_by?: string | null;
        };
        Relationships: [
          {
            foreignKeyName: "user_role_assignments_branch_code_fkey";
            columns: ["branch_code"];
            isOneToOne: false;
            referencedRelation: "branches";
            referencedColumns: ["code"];
          },
          {
            foreignKeyName: "user_role_assignments_granted_by_fkey";
            columns: ["granted_by"];
            isOneToOne: false;
            referencedRelation: "profile_identity_records";
            referencedColumns: ["id"];
          },
          {
            foreignKeyName: "user_role_assignments_granted_by_fkey";
            columns: ["granted_by"];
            isOneToOne: false;
            referencedRelation: "profiles";
            referencedColumns: ["id"];
          },
          {
            foreignKeyName: "user_role_assignments_profile_id_fkey";
            columns: ["profile_id"];
            isOneToOne: false;
            referencedRelation: "profile_identity_records";
            referencedColumns: ["id"];
          },
          {
            foreignKeyName: "user_role_assignments_profile_id_fkey";
            columns: ["profile_id"];
            isOneToOne: false;
            referencedRelation: "profiles";
            referencedColumns: ["id"];
          },
          {
            foreignKeyName: "user_role_assignments_revoked_by_fkey";
            columns: ["revoked_by"];
            isOneToOne: false;
            referencedRelation: "profile_identity_records";
            referencedColumns: ["id"];
          },
          {
            foreignKeyName: "user_role_assignments_revoked_by_fkey";
            columns: ["revoked_by"];
            isOneToOne: false;
            referencedRelation: "profiles";
            referencedColumns: ["id"];
          },
          {
            foreignKeyName: "user_role_assignments_role_code_fkey";
            columns: ["role_code"];
            isOneToOne: false;
            referencedRelation: "roles";
            referencedColumns: ["code"];
          },
        ];
      };
      work_areas: {
        Row: {
          branch_code: string;
          created_at: string;
          created_by: string | null;
          id: string;
          is_active: boolean;
          name: string;
          updated_at: string;
          updated_by: string | null;
        };
        Insert: {
          branch_code?: string;
          created_at?: string;
          created_by?: string | null;
          id?: string;
          is_active?: boolean;
          name: string;
          updated_at?: string;
          updated_by?: string | null;
        };
        Update: {
          branch_code?: string;
          created_at?: string;
          created_by?: string | null;
          id?: string;
          is_active?: boolean;
          name?: string;
          updated_at?: string;
          updated_by?: string | null;
        };
        Relationships: [
          {
            foreignKeyName: "work_areas_branch_code_fkey";
            columns: ["branch_code"];
            isOneToOne: false;
            referencedRelation: "branches";
            referencedColumns: ["code"];
          },
        ];
      };
      workflow_documents: {
        Row: {
          branch_code: string;
          created_at: string;
          created_by: string | null;
          file_bytes: number;
          id: string;
          object_path: string;
          original_name: string;
          request_id: string;
          updated_at: string;
          updated_by: string | null;
        };
        Insert: {
          branch_code: string;
          created_at?: string;
          created_by?: string | null;
          file_bytes: number;
          id?: string;
          object_path: string;
          original_name: string;
          request_id: string;
          updated_at?: string;
          updated_by?: string | null;
        };
        Update: {
          branch_code?: string;
          created_at?: string;
          created_by?: string | null;
          file_bytes?: number;
          id?: string;
          object_path?: string;
          original_name?: string;
          request_id?: string;
          updated_at?: string;
          updated_by?: string | null;
        };
        Relationships: [
          {
            foreignKeyName: "workflow_documents_branch_code_fkey";
            columns: ["branch_code"];
            isOneToOne: false;
            referencedRelation: "branches";
            referencedColumns: ["code"];
          },
          {
            foreignKeyName: "workflow_documents_request_id_fkey";
            columns: ["request_id"];
            isOneToOne: false;
            referencedRelation: "calibration_requests";
            referencedColumns: ["id"];
          },
        ];
      };
    };
    Views: {
      calibration_monitoring_records: {
        Row: {
          branch_code: string | null;
          calculated_due_date: string | null;
          calculation_base: string | null;
          calibration_date: string | null;
          calibration_date_original: string | null;
          calibration_external: string | null;
          calibration_internal: string | null;
          certificate_number: string | null;
          correction_factor: string | null;
          created_at: string | null;
          created_by: string | null;
          date_basis: string | null;
          date_source: string | null;
          days_remaining: number | null;
          due_date: string | null;
          due_date_original: string | null;
          equipment_id: string | null;
          equipment_name: string | null;
          id: string | null;
          interval_label: string | null;
          interval_months: number | null;
          is_active: boolean | null;
          issue_date: string | null;
          laboratory: string | null;
          monitoring_measurements: Json | null;
          notes: string | null;
          reported_due_date: string | null;
          resolution_note: string | null;
          result: string | null;
          significant_no: string | null;
          significant_yes: string | null;
          updated_at: string | null;
          updated_by: string | null;
          validity_status: string | null;
          verification_note: string | null;
          verification_status: string | null;
          verified_at: string | null;
          verified_by: string | null;
        };
        Relationships: [
          {
            foreignKeyName: "calibrations_branch_code_fkey";
            columns: ["branch_code"];
            isOneToOne: false;
            referencedRelation: "branches";
            referencedColumns: ["code"];
          },
          {
            foreignKeyName: "calibrations_equipment_id_branch_code_fkey";
            columns: ["equipment_id", "branch_code"];
            isOneToOne: false;
            referencedRelation: "equipment";
            referencedColumns: ["id", "branch_code"];
          },
          {
            foreignKeyName: "calibrations_equipment_id_branch_code_fkey";
            columns: ["equipment_id", "branch_code"];
            isOneToOne: false;
            referencedRelation: "equipment_monitoring_records";
            referencedColumns: ["id", "branch_code"];
          },
          {
            foreignKeyName: "calibrations_equipment_id_branch_code_fkey";
            columns: ["equipment_id", "branch_code"];
            isOneToOne: false;
            referencedRelation: "equipment_records";
            referencedColumns: ["id", "branch_code"];
          },
          {
            foreignKeyName: "calibrations_verified_by_fkey";
            columns: ["verified_by"];
            isOneToOne: false;
            referencedRelation: "profile_identity_records";
            referencedColumns: ["id"];
          },
          {
            foreignKeyName: "calibrations_verified_by_fkey";
            columns: ["verified_by"];
            isOneToOne: false;
            referencedRelation: "profiles";
            referencedColumns: ["id"];
          },
        ];
      };
      calibration_records: {
        Row: {
          branch_code: string | null;
          calculated_due_date: string | null;
          calculation_base: string | null;
          calibration_date: string | null;
          certificate_number: string | null;
          created_at: string | null;
          created_by: string | null;
          date_basis: string | null;
          date_source: string | null;
          days_remaining: number | null;
          due_date: string | null;
          equipment_id: string | null;
          equipment_name: string | null;
          id: string | null;
          interval_months: number | null;
          is_active: boolean | null;
          issue_date: string | null;
          laboratory: string | null;
          notes: string | null;
          reported_due_date: string | null;
          resolution_note: string | null;
          result: string | null;
          updated_at: string | null;
          updated_by: string | null;
          validity_status: string | null;
          verification_note: string | null;
          verification_status: string | null;
          verified_at: string | null;
          verified_by: string | null;
        };
        Relationships: [
          {
            foreignKeyName: "calibrations_branch_code_fkey";
            columns: ["branch_code"];
            isOneToOne: false;
            referencedRelation: "branches";
            referencedColumns: ["code"];
          },
          {
            foreignKeyName: "calibrations_equipment_id_branch_code_fkey";
            columns: ["equipment_id", "branch_code"];
            isOneToOne: false;
            referencedRelation: "equipment";
            referencedColumns: ["id", "branch_code"];
          },
          {
            foreignKeyName: "calibrations_equipment_id_branch_code_fkey";
            columns: ["equipment_id", "branch_code"];
            isOneToOne: false;
            referencedRelation: "equipment_monitoring_records";
            referencedColumns: ["id", "branch_code"];
          },
          {
            foreignKeyName: "calibrations_equipment_id_branch_code_fkey";
            columns: ["equipment_id", "branch_code"];
            isOneToOne: false;
            referencedRelation: "equipment_records";
            referencedColumns: ["id", "branch_code"];
          },
          {
            foreignKeyName: "calibrations_verified_by_fkey";
            columns: ["verified_by"];
            isOneToOne: false;
            referencedRelation: "profile_identity_records";
            referencedColumns: ["id"];
          },
          {
            foreignKeyName: "calibrations_verified_by_fkey";
            columns: ["verified_by"];
            isOneToOne: false;
            referencedRelation: "profiles";
            referencedColumns: ["id"];
          },
        ];
      };
      client_certificate_display_records: {
        Row: {
          account_manager_id: string | null;
          account_manager_name: string | null;
          branch_code: string | null;
          capacity: string | null;
          certificate_number: string | null;
          certificate_type_id: string | null;
          certificate_type_name: string | null;
          client_id: string | null;
          client_name: string | null;
          contract_reference: string | null;
          created_at: string | null;
          created_by: string | null;
          days_remaining: number | null;
          example_am_label: string | null;
          expiry_date: string | null;
          id: string | null;
          inspection_date: string | null;
          inspector_employee_id: string | null;
          installation_location: string | null;
          interval_months: number | null;
          is_active: boolean | null;
          is_example: boolean | null;
          issue_date: string | null;
          marketing_contact_id: string | null;
          notes: string | null;
          object_serial: string | null;
          object_type: string | null;
          order_reference: string | null;
          portfolio_id: string | null;
          previous_certificate_id: string | null;
          previous_order_value: number | null;
          previous_order_value_text: string | null;
          renewal_status: string | null;
          scope_portfolio_id: string | null;
          updated_at: string | null;
          updated_by: string | null;
          validity_status: string | null;
          verification_note: string | null;
          verification_status: string | null;
          verified_at: string | null;
          verified_by: string | null;
          work_area_id: string | null;
          work_area_name: string | null;
        };
        Relationships: [
          {
            foreignKeyName: "client_certificates_branch_code_fkey";
            columns: ["branch_code"];
            isOneToOne: false;
            referencedRelation: "branches";
            referencedColumns: ["code"];
          },
          {
            foreignKeyName: "client_certificates_certificate_type_id_branch_code_fkey";
            columns: ["certificate_type_id", "branch_code"];
            isOneToOne: false;
            referencedRelation: "certificate_types";
            referencedColumns: ["id", "branch_code"];
          },
          {
            foreignKeyName: "client_certificates_client_id_branch_code_fkey";
            columns: ["client_id", "branch_code"];
            isOneToOne: false;
            referencedRelation: "clients";
            referencedColumns: ["id", "branch_code"];
          },
          {
            foreignKeyName: "client_certificates_inspector_employee_id_branch_code_fkey";
            columns: ["inspector_employee_id", "branch_code"];
            isOneToOne: false;
            referencedRelation: "employee_directory";
            referencedColumns: ["id", "branch_code"];
          },
          {
            foreignKeyName: "client_certificates_inspector_employee_id_branch_code_fkey";
            columns: ["inspector_employee_id", "branch_code"];
            isOneToOne: false;
            referencedRelation: "employee_directory_records";
            referencedColumns: ["id", "branch_code"];
          },
          {
            foreignKeyName: "client_certificates_portfolio_id_branch_code_fkey";
            columns: ["portfolio_id", "branch_code"];
            isOneToOne: false;
            referencedRelation: "portfolio_pic_records";
            referencedColumns: ["id", "branch_code"];
          },
          {
            foreignKeyName: "client_certificates_portfolio_id_branch_code_fkey";
            columns: ["portfolio_id", "branch_code"];
            isOneToOne: false;
            referencedRelation: "portfolios";
            referencedColumns: ["id", "branch_code"];
          },
          {
            foreignKeyName: "client_certificates_previous_certificate_id_fkey";
            columns: ["previous_certificate_id"];
            isOneToOne: false;
            referencedRelation: "client_certificate_display_records";
            referencedColumns: ["id"];
          },
          {
            foreignKeyName: "client_certificates_previous_certificate_id_fkey";
            columns: ["previous_certificate_id"];
            isOneToOne: false;
            referencedRelation: "client_certificate_records";
            referencedColumns: ["id"];
          },
          {
            foreignKeyName: "client_certificates_previous_certificate_id_fkey";
            columns: ["previous_certificate_id"];
            isOneToOne: false;
            referencedRelation: "client_certificates";
            referencedColumns: ["id"];
          },
          {
            foreignKeyName: "client_certificates_previous_certificate_id_fkey";
            columns: ["previous_certificate_id"];
            isOneToOne: false;
            referencedRelation: "renewal_board_display_records";
            referencedColumns: ["id"];
          },
          {
            foreignKeyName: "client_certificates_previous_certificate_id_fkey";
            columns: ["previous_certificate_id"];
            isOneToOne: false;
            referencedRelation: "renewal_board_records";
            referencedColumns: ["id"];
          },
          {
            foreignKeyName: "client_certificates_verified_by_fkey";
            columns: ["verified_by"];
            isOneToOne: false;
            referencedRelation: "profile_identity_records";
            referencedColumns: ["id"];
          },
          {
            foreignKeyName: "client_certificates_verified_by_fkey";
            columns: ["verified_by"];
            isOneToOne: false;
            referencedRelation: "profiles";
            referencedColumns: ["id"];
          },
          {
            foreignKeyName: "clients_account_manager_id_fkey";
            columns: ["account_manager_id"];
            isOneToOne: false;
            referencedRelation: "profile_identity_records";
            referencedColumns: ["id"];
          },
          {
            foreignKeyName: "clients_account_manager_id_fkey";
            columns: ["account_manager_id"];
            isOneToOne: false;
            referencedRelation: "profiles";
            referencedColumns: ["id"];
          },
        ];
      };
      client_certificate_records: {
        Row: {
          account_manager_id: string | null;
          branch_code: string | null;
          capacity: string | null;
          certificate_number: string | null;
          certificate_type_id: string | null;
          certificate_type_name: string | null;
          client_id: string | null;
          client_name: string | null;
          contract_reference: string | null;
          created_at: string | null;
          created_by: string | null;
          days_remaining: number | null;
          example_am_label: string | null;
          expiry_date: string | null;
          id: string | null;
          inspection_date: string | null;
          inspector_employee_id: string | null;
          installation_location: string | null;
          interval_months: number | null;
          is_active: boolean | null;
          is_example: boolean | null;
          issue_date: string | null;
          notes: string | null;
          object_serial: string | null;
          object_type: string | null;
          order_reference: string | null;
          portfolio_id: string | null;
          previous_certificate_id: string | null;
          previous_order_value: number | null;
          renewal_status: string | null;
          scope_portfolio_id: string | null;
          updated_at: string | null;
          updated_by: string | null;
          validity_status: string | null;
          verification_note: string | null;
          verification_status: string | null;
          verified_at: string | null;
          verified_by: string | null;
          work_area_id: string | null;
        };
        Relationships: [
          {
            foreignKeyName: "client_certificates_branch_code_fkey";
            columns: ["branch_code"];
            isOneToOne: false;
            referencedRelation: "branches";
            referencedColumns: ["code"];
          },
          {
            foreignKeyName: "client_certificates_certificate_type_id_branch_code_fkey";
            columns: ["certificate_type_id", "branch_code"];
            isOneToOne: false;
            referencedRelation: "certificate_types";
            referencedColumns: ["id", "branch_code"];
          },
          {
            foreignKeyName: "client_certificates_client_id_branch_code_fkey";
            columns: ["client_id", "branch_code"];
            isOneToOne: false;
            referencedRelation: "clients";
            referencedColumns: ["id", "branch_code"];
          },
          {
            foreignKeyName: "client_certificates_inspector_employee_id_branch_code_fkey";
            columns: ["inspector_employee_id", "branch_code"];
            isOneToOne: false;
            referencedRelation: "employee_directory";
            referencedColumns: ["id", "branch_code"];
          },
          {
            foreignKeyName: "client_certificates_inspector_employee_id_branch_code_fkey";
            columns: ["inspector_employee_id", "branch_code"];
            isOneToOne: false;
            referencedRelation: "employee_directory_records";
            referencedColumns: ["id", "branch_code"];
          },
          {
            foreignKeyName: "client_certificates_portfolio_id_branch_code_fkey";
            columns: ["portfolio_id", "branch_code"];
            isOneToOne: false;
            referencedRelation: "portfolio_pic_records";
            referencedColumns: ["id", "branch_code"];
          },
          {
            foreignKeyName: "client_certificates_portfolio_id_branch_code_fkey";
            columns: ["portfolio_id", "branch_code"];
            isOneToOne: false;
            referencedRelation: "portfolios";
            referencedColumns: ["id", "branch_code"];
          },
          {
            foreignKeyName: "client_certificates_previous_certificate_id_fkey";
            columns: ["previous_certificate_id"];
            isOneToOne: false;
            referencedRelation: "client_certificate_display_records";
            referencedColumns: ["id"];
          },
          {
            foreignKeyName: "client_certificates_previous_certificate_id_fkey";
            columns: ["previous_certificate_id"];
            isOneToOne: false;
            referencedRelation: "client_certificate_records";
            referencedColumns: ["id"];
          },
          {
            foreignKeyName: "client_certificates_previous_certificate_id_fkey";
            columns: ["previous_certificate_id"];
            isOneToOne: false;
            referencedRelation: "client_certificates";
            referencedColumns: ["id"];
          },
          {
            foreignKeyName: "client_certificates_previous_certificate_id_fkey";
            columns: ["previous_certificate_id"];
            isOneToOne: false;
            referencedRelation: "renewal_board_display_records";
            referencedColumns: ["id"];
          },
          {
            foreignKeyName: "client_certificates_previous_certificate_id_fkey";
            columns: ["previous_certificate_id"];
            isOneToOne: false;
            referencedRelation: "renewal_board_records";
            referencedColumns: ["id"];
          },
          {
            foreignKeyName: "client_certificates_verified_by_fkey";
            columns: ["verified_by"];
            isOneToOne: false;
            referencedRelation: "profile_identity_records";
            referencedColumns: ["id"];
          },
          {
            foreignKeyName: "client_certificates_verified_by_fkey";
            columns: ["verified_by"];
            isOneToOne: false;
            referencedRelation: "profiles";
            referencedColumns: ["id"];
          },
          {
            foreignKeyName: "clients_account_manager_id_fkey";
            columns: ["account_manager_id"];
            isOneToOne: false;
            referencedRelation: "profile_identity_records";
            referencedColumns: ["id"];
          },
          {
            foreignKeyName: "clients_account_manager_id_fkey";
            columns: ["account_manager_id"];
            isOneToOne: false;
            referencedRelation: "profiles";
            referencedColumns: ["id"];
          },
        ];
      };
      employee_directory_records: {
        Row: {
          archive_reason: string | null;
          archived_at: string | null;
          archived_by: string | null;
          branch_code: string | null;
          created_at: string | null;
          created_by: string | null;
          employment_category: string | null;
          employment_status: string | null;
          employment_status_effective_on: string | null;
          employment_status_note: string | null;
          employment_status_reason: string | null;
          employment_status_version: number | null;
          full_name: string | null;
          id: string | null;
          is_active: boolean | null;
          merge_reason: string | null;
          merged_at: string | null;
          merged_into_employee_id: string | null;
          npp: string | null;
          organization_unit: string | null;
          position: string | null;
          source_nrk_label: string | null;
          updated_at: string | null;
          updated_by: string | null;
          verification_note: string | null;
          verification_status: string | null;
          verified_at: string | null;
          verified_by: string | null;
        };
        Insert: {
          archive_reason?: string | null;
          archived_at?: string | null;
          archived_by?: string | null;
          branch_code?: string | null;
          created_at?: string | null;
          created_by?: string | null;
          employment_category?: string | null;
          employment_status?: string | null;
          employment_status_effective_on?: string | null;
          employment_status_note?: string | null;
          employment_status_reason?: string | null;
          employment_status_version?: number | null;
          full_name?: string | null;
          id?: string | null;
          is_active?: boolean | null;
          merge_reason?: string | null;
          merged_at?: string | null;
          merged_into_employee_id?: string | null;
          npp?: string | null;
          organization_unit?: string | null;
          position?: string | null;
          source_nrk_label?: string | null;
          updated_at?: string | null;
          updated_by?: string | null;
          verification_note?: string | null;
          verification_status?: string | null;
          verified_at?: string | null;
          verified_by?: string | null;
        };
        Update: {
          archive_reason?: string | null;
          archived_at?: string | null;
          archived_by?: string | null;
          branch_code?: string | null;
          created_at?: string | null;
          created_by?: string | null;
          employment_category?: string | null;
          employment_status?: string | null;
          employment_status_effective_on?: string | null;
          employment_status_note?: string | null;
          employment_status_reason?: string | null;
          employment_status_version?: number | null;
          full_name?: string | null;
          id?: string | null;
          is_active?: boolean | null;
          merge_reason?: string | null;
          merged_at?: string | null;
          merged_into_employee_id?: string | null;
          npp?: string | null;
          organization_unit?: string | null;
          position?: string | null;
          source_nrk_label?: string | null;
          updated_at?: string | null;
          updated_by?: string | null;
          verification_note?: string | null;
          verification_status?: string | null;
          verified_at?: string | null;
          verified_by?: string | null;
        };
        Relationships: [
          {
            foreignKeyName: "employee_directory_archived_by_fkey";
            columns: ["archived_by"];
            isOneToOne: false;
            referencedRelation: "profile_identity_records";
            referencedColumns: ["id"];
          },
          {
            foreignKeyName: "employee_directory_archived_by_fkey";
            columns: ["archived_by"];
            isOneToOne: false;
            referencedRelation: "profiles";
            referencedColumns: ["id"];
          },
          {
            foreignKeyName: "employee_directory_branch_code_fkey";
            columns: ["branch_code"];
            isOneToOne: false;
            referencedRelation: "branches";
            referencedColumns: ["code"];
          },
          {
            foreignKeyName: "employee_directory_merged_into_employee_id_branch_code_fkey";
            columns: ["merged_into_employee_id", "branch_code"];
            isOneToOne: false;
            referencedRelation: "employee_directory";
            referencedColumns: ["id", "branch_code"];
          },
          {
            foreignKeyName: "employee_directory_merged_into_employee_id_branch_code_fkey";
            columns: ["merged_into_employee_id", "branch_code"];
            isOneToOne: false;
            referencedRelation: "employee_directory_records";
            referencedColumns: ["id", "branch_code"];
          },
          {
            foreignKeyName: "employee_directory_verified_by_fkey";
            columns: ["verified_by"];
            isOneToOne: false;
            referencedRelation: "profile_identity_records";
            referencedColumns: ["id"];
          },
          {
            foreignKeyName: "employee_directory_verified_by_fkey";
            columns: ["verified_by"];
            isOneToOne: false;
            referencedRelation: "profiles";
            referencedColumns: ["id"];
          },
        ];
      };
      equipment_monitoring_records: {
        Row: {
          asset_id: string | null;
          branch_code: string | null;
          brand: string | null;
          brand_type: string | null;
          calibration_date_original: string | null;
          calibration_external: string | null;
          calibration_internal: string | null;
          client_id: string | null;
          color: string | null;
          correction_factor: string | null;
          created_at: string | null;
          created_by: string | null;
          due_date_original: string | null;
          eligibility_status: string | null;
          id: string | null;
          is_active: boolean | null;
          item_condition: string | null;
          item_status: string | null;
          latest_calibration_date: string | null;
          latest_calibration_id: string | null;
          latest_due_date: string | null;
          location: string | null;
          measurement_range: string | null;
          model: string | null;
          monitoring_certificate: string | null;
          monitoring_interval: string | null;
          monitoring_laboratory: string | null;
          monitoring_measurements: Json | null;
          name: string | null;
          notes: string | null;
          ownership: string | null;
          portfolio_code: string | null;
          portfolio_id: string | null;
          portfolio_name: string | null;
          responsible_employee_id: string | null;
          serial: string | null;
          significant_no: string | null;
          significant_yes: string | null;
          specification_size: string | null;
          tag: string | null;
          unit: string | null;
          updated_at: string | null;
          updated_by: string | null;
          validity_status: string | null;
          verification_status: string | null;
          verified_at: string | null;
          verified_by: string | null;
        };
        Relationships: [
          {
            foreignKeyName: "equipment_branch_code_fkey";
            columns: ["branch_code"];
            isOneToOne: false;
            referencedRelation: "branches";
            referencedColumns: ["code"];
          },
          {
            foreignKeyName: "equipment_client_id_branch_code_fkey";
            columns: ["client_id", "branch_code"];
            isOneToOne: false;
            referencedRelation: "clients";
            referencedColumns: ["id", "branch_code"];
          },
          {
            foreignKeyName: "equipment_portfolio_id_branch_code_fkey";
            columns: ["portfolio_id", "branch_code"];
            isOneToOne: false;
            referencedRelation: "portfolio_pic_records";
            referencedColumns: ["id", "branch_code"];
          },
          {
            foreignKeyName: "equipment_portfolio_id_branch_code_fkey";
            columns: ["portfolio_id", "branch_code"];
            isOneToOne: false;
            referencedRelation: "portfolios";
            referencedColumns: ["id", "branch_code"];
          },
          {
            foreignKeyName: "equipment_responsible_employee_id_branch_code_fkey";
            columns: ["responsible_employee_id", "branch_code"];
            isOneToOne: false;
            referencedRelation: "employee_directory";
            referencedColumns: ["id", "branch_code"];
          },
          {
            foreignKeyName: "equipment_responsible_employee_id_branch_code_fkey";
            columns: ["responsible_employee_id", "branch_code"];
            isOneToOne: false;
            referencedRelation: "employee_directory_records";
            referencedColumns: ["id", "branch_code"];
          },
          {
            foreignKeyName: "equipment_verified_by_fkey";
            columns: ["verified_by"];
            isOneToOne: false;
            referencedRelation: "profile_identity_records";
            referencedColumns: ["id"];
          },
          {
            foreignKeyName: "equipment_verified_by_fkey";
            columns: ["verified_by"];
            isOneToOne: false;
            referencedRelation: "profiles";
            referencedColumns: ["id"];
          },
        ];
      };
      equipment_records: {
        Row: {
          asset_id: string | null;
          branch_code: string | null;
          brand: string | null;
          client_id: string | null;
          created_at: string | null;
          created_by: string | null;
          eligibility_status: string | null;
          id: string | null;
          is_active: boolean | null;
          latest_calibration_id: string | null;
          latest_due_date: string | null;
          location: string | null;
          measurement_range: string | null;
          model: string | null;
          name: string | null;
          notes: string | null;
          ownership: string | null;
          portfolio_id: string | null;
          responsible_employee_id: string | null;
          serial: string | null;
          tag: string | null;
          unit: string | null;
          updated_at: string | null;
          updated_by: string | null;
          validity_status: string | null;
          verification_status: string | null;
          verified_at: string | null;
          verified_by: string | null;
        };
        Relationships: [
          {
            foreignKeyName: "equipment_branch_code_fkey";
            columns: ["branch_code"];
            isOneToOne: false;
            referencedRelation: "branches";
            referencedColumns: ["code"];
          },
          {
            foreignKeyName: "equipment_client_id_branch_code_fkey";
            columns: ["client_id", "branch_code"];
            isOneToOne: false;
            referencedRelation: "clients";
            referencedColumns: ["id", "branch_code"];
          },
          {
            foreignKeyName: "equipment_portfolio_id_branch_code_fkey";
            columns: ["portfolio_id", "branch_code"];
            isOneToOne: false;
            referencedRelation: "portfolio_pic_records";
            referencedColumns: ["id", "branch_code"];
          },
          {
            foreignKeyName: "equipment_portfolio_id_branch_code_fkey";
            columns: ["portfolio_id", "branch_code"];
            isOneToOne: false;
            referencedRelation: "portfolios";
            referencedColumns: ["id", "branch_code"];
          },
          {
            foreignKeyName: "equipment_responsible_employee_id_branch_code_fkey";
            columns: ["responsible_employee_id", "branch_code"];
            isOneToOne: false;
            referencedRelation: "employee_directory";
            referencedColumns: ["id", "branch_code"];
          },
          {
            foreignKeyName: "equipment_responsible_employee_id_branch_code_fkey";
            columns: ["responsible_employee_id", "branch_code"];
            isOneToOne: false;
            referencedRelation: "employee_directory_records";
            referencedColumns: ["id", "branch_code"];
          },
          {
            foreignKeyName: "equipment_verified_by_fkey";
            columns: ["verified_by"];
            isOneToOne: false;
            referencedRelation: "profile_identity_records";
            referencedColumns: ["id"];
          },
          {
            foreignKeyName: "equipment_verified_by_fkey";
            columns: ["verified_by"];
            isOneToOne: false;
            referencedRelation: "profiles";
            referencedColumns: ["id"];
          },
        ];
      };
      notification_inbox_records: {
        Row: {
          activity_group_id: string | null;
          branch_code: string | null;
          category: string | null;
          context_name: string | null;
          created_at: string | null;
          current_status: string | null;
          entity_title: string | null;
          event_id: string | null;
          event_notes: string | null;
          event_status: string | null;
          expires_on: string | null;
          href: string | null;
          id: string | null;
          portfolio_code: string | null;
          process_reset: boolean | null;
          profile_id: string | null;
          read_at: string | null;
          reference_number: string | null;
          replacement_certificate_number: string | null;
          search_text: string | null;
          target_href: string | null;
          title: string | null;
          updated_at: string | null;
        };
        Relationships: [
          {
            foreignKeyName: "user_notifications_branch_code_fkey";
            columns: ["branch_code"];
            isOneToOne: false;
            referencedRelation: "branches";
            referencedColumns: ["code"];
          },
          {
            foreignKeyName: "user_notifications_profile_id_fkey";
            columns: ["profile_id"];
            isOneToOne: false;
            referencedRelation: "profile_identity_records";
            referencedColumns: ["id"];
          },
          {
            foreignKeyName: "user_notifications_profile_id_fkey";
            columns: ["profile_id"];
            isOneToOne: false;
            referencedRelation: "profiles";
            referencedColumns: ["id"];
          },
        ];
      };
      operational_scope_records: {
        Row: {
          account_manager_id: string | null;
          branch_code: string | null;
          certificate_type_id: string | null;
          client_id: string | null;
          domain: string | null;
          entity_name: string | null;
          expiry_date: string | null;
          id: string | null;
          is_example: boolean | null;
          portfolio_ids: string[] | null;
          previous_order_value: number | null;
          title: string | null;
          validity_status: string | null;
          verification_status: string | null;
          work_area_id: string | null;
        };
        Relationships: [];
      };
      personnel_certificate_portfolios: {
        Row: {
          branch_code: string | null;
          certificate_number: string | null;
          certificate_type_id: string | null;
          certificate_type_name: string | null;
          created_at: string | null;
          created_by: string | null;
          days_remaining: number | null;
          employee_id: string | null;
          employee_name: string | null;
          expiry_date: string | null;
          id: string | null;
          interval_months: number | null;
          is_active: boolean | null;
          issue_date: string | null;
          issuer: string | null;
          notes: string | null;
          npp: string | null;
          original_holder_name: string | null;
          original_title: string | null;
          portfolio_ids: string[] | null;
          previous_certificate_id: string | null;
          renewal_status: string | null;
          source_folder_url: string | null;
          source_provider: string | null;
          superseded_by_certificate_id: string | null;
          updated_at: string | null;
          updated_by: string | null;
          validity_kind: string | null;
          validity_status: string | null;
          verification_note: string | null;
          verification_status: string | null;
          verified_at: string | null;
          verified_by: string | null;
        };
        Relationships: [
          {
            foreignKeyName: "personnel_certificates_branch_code_fkey";
            columns: ["branch_code"];
            isOneToOne: false;
            referencedRelation: "branches";
            referencedColumns: ["code"];
          },
          {
            foreignKeyName: "personnel_certificates_certificate_type_id_branch_code_fkey";
            columns: ["certificate_type_id", "branch_code"];
            isOneToOne: false;
            referencedRelation: "certificate_types";
            referencedColumns: ["id", "branch_code"];
          },
          {
            foreignKeyName: "personnel_certificates_employee_id_branch_code_fkey";
            columns: ["employee_id", "branch_code"];
            isOneToOne: false;
            referencedRelation: "employee_directory";
            referencedColumns: ["id", "branch_code"];
          },
          {
            foreignKeyName: "personnel_certificates_employee_id_branch_code_fkey";
            columns: ["employee_id", "branch_code"];
            isOneToOne: false;
            referencedRelation: "employee_directory_records";
            referencedColumns: ["id", "branch_code"];
          },
          {
            foreignKeyName: "personnel_certificates_verified_by_fkey";
            columns: ["verified_by"];
            isOneToOne: false;
            referencedRelation: "profile_identity_records";
            referencedColumns: ["id"];
          },
          {
            foreignKeyName: "personnel_certificates_verified_by_fkey";
            columns: ["verified_by"];
            isOneToOne: false;
            referencedRelation: "profiles";
            referencedColumns: ["id"];
          },
          {
            foreignKeyName: "personnel_renewal_cases_certificate_id_fkey";
            columns: ["previous_certificate_id"];
            isOneToOne: false;
            referencedRelation: "personnel_certificate_portfolios";
            referencedColumns: ["id"];
          },
          {
            foreignKeyName: "personnel_renewal_cases_certificate_id_fkey";
            columns: ["previous_certificate_id"];
            isOneToOne: false;
            referencedRelation: "personnel_certificate_records";
            referencedColumns: ["id"];
          },
          {
            foreignKeyName: "personnel_renewal_cases_certificate_id_fkey";
            columns: ["previous_certificate_id"];
            isOneToOne: false;
            referencedRelation: "personnel_certificates";
            referencedColumns: ["id"];
          },
        ];
      };
      personnel_certificate_records: {
        Row: {
          branch_code: string | null;
          certificate_number: string | null;
          certificate_type_id: string | null;
          certificate_type_name: string | null;
          created_at: string | null;
          created_by: string | null;
          days_remaining: number | null;
          employee_id: string | null;
          employee_name: string | null;
          expiry_date: string | null;
          id: string | null;
          interval_months: number | null;
          is_active: boolean | null;
          issue_date: string | null;
          issuer: string | null;
          notes: string | null;
          npp: string | null;
          original_holder_name: string | null;
          original_title: string | null;
          source_folder_url: string | null;
          source_provider: string | null;
          updated_at: string | null;
          updated_by: string | null;
          validity_kind: string | null;
          validity_status: string | null;
          verification_note: string | null;
          verification_status: string | null;
          verified_at: string | null;
          verified_by: string | null;
        };
        Relationships: [
          {
            foreignKeyName: "personnel_certificates_branch_code_fkey";
            columns: ["branch_code"];
            isOneToOne: false;
            referencedRelation: "branches";
            referencedColumns: ["code"];
          },
          {
            foreignKeyName: "personnel_certificates_certificate_type_id_branch_code_fkey";
            columns: ["certificate_type_id", "branch_code"];
            isOneToOne: false;
            referencedRelation: "certificate_types";
            referencedColumns: ["id", "branch_code"];
          },
          {
            foreignKeyName: "personnel_certificates_employee_id_branch_code_fkey";
            columns: ["employee_id", "branch_code"];
            isOneToOne: false;
            referencedRelation: "employee_directory";
            referencedColumns: ["id", "branch_code"];
          },
          {
            foreignKeyName: "personnel_certificates_employee_id_branch_code_fkey";
            columns: ["employee_id", "branch_code"];
            isOneToOne: false;
            referencedRelation: "employee_directory_records";
            referencedColumns: ["id", "branch_code"];
          },
          {
            foreignKeyName: "personnel_certificates_verified_by_fkey";
            columns: ["verified_by"];
            isOneToOne: false;
            referencedRelation: "profile_identity_records";
            referencedColumns: ["id"];
          },
          {
            foreignKeyName: "personnel_certificates_verified_by_fkey";
            columns: ["verified_by"];
            isOneToOne: false;
            referencedRelation: "profiles";
            referencedColumns: ["id"];
          },
        ];
      };
      portfolio_pic_records: {
        Row: {
          branch_code: string | null;
          code: string | null;
          created_at: string | null;
          created_by: string | null;
          id: string | null;
          is_active: boolean | null;
          marketing_contact_id: string | null;
          marketing_pic_name: string | null;
          name: string | null;
          updated_at: string | null;
          updated_by: string | null;
        };
        Relationships: [
          {
            foreignKeyName: "portfolios_branch_code_fkey";
            columns: ["branch_code"];
            isOneToOne: false;
            referencedRelation: "branches";
            referencedColumns: ["code"];
          },
          {
            foreignKeyName: "portfolios_marketing_contact_branch_fk";
            columns: ["marketing_contact_id", "branch_code"];
            isOneToOne: false;
            referencedRelation: "marketing_contacts";
            referencedColumns: ["id", "branch_code"];
          },
        ];
      };
      profile_identity_records: {
        Row: {
          activated_at: string | null;
          activated_by: string | null;
          branch_code: string | null;
          created_at: string | null;
          created_by: string | null;
          display_name: string | null;
          email: string | null;
          employee_id: string | null;
          full_name: string | null;
          id: string | null;
          is_active: boolean | null;
          npp: string | null;
          retired_at: string | null;
          retirement_reason: string | null;
          role_code: string | null;
          updated_at: string | null;
          updated_by: string | null;
          whatsapp: string | null;
        };
        Relationships: [
          {
            foreignKeyName: "profiles_branch_code_fkey";
            columns: ["branch_code"];
            isOneToOne: false;
            referencedRelation: "branches";
            referencedColumns: ["code"];
          },
          {
            foreignKeyName: "profiles_employee_branch_fk";
            columns: ["employee_id", "branch_code"];
            isOneToOne: false;
            referencedRelation: "employee_directory";
            referencedColumns: ["id", "branch_code"];
          },
          {
            foreignKeyName: "profiles_employee_branch_fk";
            columns: ["employee_id", "branch_code"];
            isOneToOne: false;
            referencedRelation: "employee_directory_records";
            referencedColumns: ["id", "branch_code"];
          },
          {
            foreignKeyName: "profiles_role_code_fkey";
            columns: ["role_code"];
            isOneToOne: false;
            referencedRelation: "roles";
            referencedColumns: ["code"];
          },
        ];
      };
      renewal_board_display_records: {
        Row: {
          account_manager_id: string | null;
          account_manager_name: string | null;
          branch_code: string | null;
          capacity: string | null;
          certificate_number: string | null;
          certificate_type_id: string | null;
          certificate_type_name: string | null;
          client_id: string | null;
          client_name: string | null;
          contract_reference: string | null;
          created_at: string | null;
          created_by: string | null;
          days_remaining: number | null;
          example_am_label: string | null;
          expiry_date: string | null;
          id: string | null;
          inspection_date: string | null;
          inspector_employee_id: string | null;
          installation_location: string | null;
          interval_months: number | null;
          is_active: boolean | null;
          is_example: boolean | null;
          issue_date: string | null;
          marketing_contact_id: string | null;
          notes: string | null;
          object_serial: string | null;
          object_type: string | null;
          opportunity_id: string | null;
          order_reference: string | null;
          portfolio_id: string | null;
          previous_certificate_id: string | null;
          previous_order_value: number | null;
          previous_order_value_text: string | null;
          renewal_status: string | null;
          scope_portfolio_id: string | null;
          stage: string | null;
          updated_at: string | null;
          updated_by: string | null;
          validity_status: string | null;
          verification_note: string | null;
          verification_status: string | null;
          verified_at: string | null;
          verified_by: string | null;
          work_area_id: string | null;
        };
        Relationships: [
          {
            foreignKeyName: "client_certificates_branch_code_fkey";
            columns: ["branch_code"];
            isOneToOne: false;
            referencedRelation: "branches";
            referencedColumns: ["code"];
          },
          {
            foreignKeyName: "client_certificates_certificate_type_id_branch_code_fkey";
            columns: ["certificate_type_id", "branch_code"];
            isOneToOne: false;
            referencedRelation: "certificate_types";
            referencedColumns: ["id", "branch_code"];
          },
          {
            foreignKeyName: "client_certificates_client_id_branch_code_fkey";
            columns: ["client_id", "branch_code"];
            isOneToOne: false;
            referencedRelation: "clients";
            referencedColumns: ["id", "branch_code"];
          },
          {
            foreignKeyName: "client_certificates_inspector_employee_id_branch_code_fkey";
            columns: ["inspector_employee_id", "branch_code"];
            isOneToOne: false;
            referencedRelation: "employee_directory";
            referencedColumns: ["id", "branch_code"];
          },
          {
            foreignKeyName: "client_certificates_inspector_employee_id_branch_code_fkey";
            columns: ["inspector_employee_id", "branch_code"];
            isOneToOne: false;
            referencedRelation: "employee_directory_records";
            referencedColumns: ["id", "branch_code"];
          },
          {
            foreignKeyName: "client_certificates_portfolio_id_branch_code_fkey";
            columns: ["portfolio_id", "branch_code"];
            isOneToOne: false;
            referencedRelation: "portfolio_pic_records";
            referencedColumns: ["id", "branch_code"];
          },
          {
            foreignKeyName: "client_certificates_portfolio_id_branch_code_fkey";
            columns: ["portfolio_id", "branch_code"];
            isOneToOne: false;
            referencedRelation: "portfolios";
            referencedColumns: ["id", "branch_code"];
          },
          {
            foreignKeyName: "client_certificates_previous_certificate_id_fkey";
            columns: ["previous_certificate_id"];
            isOneToOne: false;
            referencedRelation: "client_certificate_display_records";
            referencedColumns: ["id"];
          },
          {
            foreignKeyName: "client_certificates_previous_certificate_id_fkey";
            columns: ["previous_certificate_id"];
            isOneToOne: false;
            referencedRelation: "client_certificate_records";
            referencedColumns: ["id"];
          },
          {
            foreignKeyName: "client_certificates_previous_certificate_id_fkey";
            columns: ["previous_certificate_id"];
            isOneToOne: false;
            referencedRelation: "client_certificates";
            referencedColumns: ["id"];
          },
          {
            foreignKeyName: "client_certificates_previous_certificate_id_fkey";
            columns: ["previous_certificate_id"];
            isOneToOne: false;
            referencedRelation: "renewal_board_display_records";
            referencedColumns: ["id"];
          },
          {
            foreignKeyName: "client_certificates_previous_certificate_id_fkey";
            columns: ["previous_certificate_id"];
            isOneToOne: false;
            referencedRelation: "renewal_board_records";
            referencedColumns: ["id"];
          },
          {
            foreignKeyName: "client_certificates_verified_by_fkey";
            columns: ["verified_by"];
            isOneToOne: false;
            referencedRelation: "profile_identity_records";
            referencedColumns: ["id"];
          },
          {
            foreignKeyName: "client_certificates_verified_by_fkey";
            columns: ["verified_by"];
            isOneToOne: false;
            referencedRelation: "profiles";
            referencedColumns: ["id"];
          },
          {
            foreignKeyName: "clients_account_manager_id_fkey";
            columns: ["account_manager_id"];
            isOneToOne: false;
            referencedRelation: "profile_identity_records";
            referencedColumns: ["id"];
          },
          {
            foreignKeyName: "clients_account_manager_id_fkey";
            columns: ["account_manager_id"];
            isOneToOne: false;
            referencedRelation: "profiles";
            referencedColumns: ["id"];
          },
        ];
      };
      renewal_board_records: {
        Row: {
          account_manager_id: string | null;
          branch_code: string | null;
          capacity: string | null;
          certificate_number: string | null;
          certificate_type_id: string | null;
          certificate_type_name: string | null;
          client_id: string | null;
          client_name: string | null;
          contract_reference: string | null;
          created_at: string | null;
          created_by: string | null;
          days_remaining: number | null;
          example_am_label: string | null;
          expiry_date: string | null;
          id: string | null;
          inspection_date: string | null;
          inspector_employee_id: string | null;
          installation_location: string | null;
          interval_months: number | null;
          is_active: boolean | null;
          is_example: boolean | null;
          issue_date: string | null;
          notes: string | null;
          object_serial: string | null;
          object_type: string | null;
          opportunity_id: string | null;
          order_reference: string | null;
          portfolio_id: string | null;
          previous_certificate_id: string | null;
          previous_order_value: number | null;
          previous_order_value_text: string | null;
          renewal_status: string | null;
          scope_portfolio_id: string | null;
          stage: string | null;
          updated_at: string | null;
          updated_by: string | null;
          validity_status: string | null;
          verification_note: string | null;
          verification_status: string | null;
          verified_at: string | null;
          verified_by: string | null;
          work_area_id: string | null;
        };
        Relationships: [
          {
            foreignKeyName: "client_certificates_branch_code_fkey";
            columns: ["branch_code"];
            isOneToOne: false;
            referencedRelation: "branches";
            referencedColumns: ["code"];
          },
          {
            foreignKeyName: "client_certificates_certificate_type_id_branch_code_fkey";
            columns: ["certificate_type_id", "branch_code"];
            isOneToOne: false;
            referencedRelation: "certificate_types";
            referencedColumns: ["id", "branch_code"];
          },
          {
            foreignKeyName: "client_certificates_client_id_branch_code_fkey";
            columns: ["client_id", "branch_code"];
            isOneToOne: false;
            referencedRelation: "clients";
            referencedColumns: ["id", "branch_code"];
          },
          {
            foreignKeyName: "client_certificates_inspector_employee_id_branch_code_fkey";
            columns: ["inspector_employee_id", "branch_code"];
            isOneToOne: false;
            referencedRelation: "employee_directory";
            referencedColumns: ["id", "branch_code"];
          },
          {
            foreignKeyName: "client_certificates_inspector_employee_id_branch_code_fkey";
            columns: ["inspector_employee_id", "branch_code"];
            isOneToOne: false;
            referencedRelation: "employee_directory_records";
            referencedColumns: ["id", "branch_code"];
          },
          {
            foreignKeyName: "client_certificates_portfolio_id_branch_code_fkey";
            columns: ["portfolio_id", "branch_code"];
            isOneToOne: false;
            referencedRelation: "portfolio_pic_records";
            referencedColumns: ["id", "branch_code"];
          },
          {
            foreignKeyName: "client_certificates_portfolio_id_branch_code_fkey";
            columns: ["portfolio_id", "branch_code"];
            isOneToOne: false;
            referencedRelation: "portfolios";
            referencedColumns: ["id", "branch_code"];
          },
          {
            foreignKeyName: "client_certificates_previous_certificate_id_fkey";
            columns: ["previous_certificate_id"];
            isOneToOne: false;
            referencedRelation: "client_certificate_display_records";
            referencedColumns: ["id"];
          },
          {
            foreignKeyName: "client_certificates_previous_certificate_id_fkey";
            columns: ["previous_certificate_id"];
            isOneToOne: false;
            referencedRelation: "client_certificate_records";
            referencedColumns: ["id"];
          },
          {
            foreignKeyName: "client_certificates_previous_certificate_id_fkey";
            columns: ["previous_certificate_id"];
            isOneToOne: false;
            referencedRelation: "client_certificates";
            referencedColumns: ["id"];
          },
          {
            foreignKeyName: "client_certificates_previous_certificate_id_fkey";
            columns: ["previous_certificate_id"];
            isOneToOne: false;
            referencedRelation: "renewal_board_display_records";
            referencedColumns: ["id"];
          },
          {
            foreignKeyName: "client_certificates_previous_certificate_id_fkey";
            columns: ["previous_certificate_id"];
            isOneToOne: false;
            referencedRelation: "renewal_board_records";
            referencedColumns: ["id"];
          },
          {
            foreignKeyName: "client_certificates_verified_by_fkey";
            columns: ["verified_by"];
            isOneToOne: false;
            referencedRelation: "profile_identity_records";
            referencedColumns: ["id"];
          },
          {
            foreignKeyName: "client_certificates_verified_by_fkey";
            columns: ["verified_by"];
            isOneToOne: false;
            referencedRelation: "profiles";
            referencedColumns: ["id"];
          },
          {
            foreignKeyName: "clients_account_manager_id_fkey";
            columns: ["account_manager_id"];
            isOneToOne: false;
            referencedRelation: "profile_identity_records";
            referencedColumns: ["id"];
          },
          {
            foreignKeyName: "clients_account_manager_id_fkey";
            columns: ["account_manager_id"];
            isOneToOne: false;
            referencedRelation: "profiles";
            referencedColumns: ["id"];
          },
        ];
      };
      user_notification_details: {
        Row: {
          branch_code: string | null;
          created_at: string | null;
          display_href: string | null;
          display_title: string | null;
          event_id: string | null;
          href: string | null;
          id: string | null;
          profile_id: string | null;
          read_at: string | null;
          replacement_certificate_number: string | null;
          title: string | null;
          updated_at: string | null;
        };
        Relationships: [
          {
            foreignKeyName: "user_notifications_branch_code_fkey";
            columns: ["branch_code"];
            isOneToOne: false;
            referencedRelation: "branches";
            referencedColumns: ["code"];
          },
          {
            foreignKeyName: "user_notifications_profile_id_fkey";
            columns: ["profile_id"];
            isOneToOne: false;
            referencedRelation: "profile_identity_records";
            referencedColumns: ["id"];
          },
          {
            foreignKeyName: "user_notifications_profile_id_fkey";
            columns: ["profile_id"];
            isOneToOne: false;
            referencedRelation: "profiles";
            referencedColumns: ["id"];
          },
        ];
      };
    };
    Functions: {
      valida_session_status: {
        Args: { touch_activity?: boolean };
        Returns: Json;
      };
      end_valida_session: {
        Args: Record<PropertyKey, never>;
        Returns: undefined;
      };
      manage_email_delivery: {
        Args: { b: string; job: string; operation: string; reason: string };
        Returns: undefined;
      };
      configure_email_reminders: {
        Args: { active: boolean; b: string; thresholds: number[] }
        Returns: undefined
      }
      enqueue_client_renewal_email: {
        Args: {
          actor_id: string;
          expected_revision: string;
          template_version: number;
          b: string
          certificate: string
          delivery_mode: string
          email_body: string
          email_subject: string
          pic: string
        }
        Returns: string
      }
      enqueue_due_email_reminders: {
        Args: { delivery_mode: string }
        Returns: number
      }
      claim_email_deliveries: {
        Args: { batch_size: number; delivery_mode: string; only_job?: string }
        Returns: {
          attempt_count: number
          body: string
          branch_code: string
          claim_token: string | null
          claimed_at: string | null
          contact_id: string | null
          created_at: string
          created_by: string | null
          dedupe_key: string
          domain: string
          id: string
          kind: string
          mode: string
          next_attempt_at: string
          provider_request_id: string | null
          recipient: string
          recipient_profile_id: string | null
          record_id: string
          result_code: string | null
          source_revision: string
          state: string
          subject: string
          updated_at: string
        }[]
        SetofOptions: {
          from: "*"
          to: "email_outbox"
          isOneToOne: false
          isSetofReturn: true
        }
      }
      finish_email_delivery: {
        Args: {
          claim: string
          job: string
          provider_request: string
          result: string
          result_state: string
          retry_seconds?: number
        }
        Returns: boolean
      }
      calibration_request_form_identity: {
        Args: { r: string };
        Returns: {
          requester_employee_id: string;
          requester_npp: string;
        }[];
      };
      calibration_request_supervisors: {
        Args: { b: string };
        Returns: {
          full_name: string;
          id: string;
          role_code: string;
        }[];
      };
      commit_import: { Args: { batch: string }; Returns: number };
      commit_personnel_certificate_import: {
        Args: { batch: string };
        Returns: number;
      };
      approve_personnel_import_batch: {
        Args: { batch: string };
        Returns: number;
      };
      complete_personnel_renewal: {
        Args: {
          case_id: string;
          expected_version: number;
          new_certificate: Json;
          process_note: string;
        };
        Returns: string;
      };
      create_equipment_with_calibration: {
        Args: { asset: Json; b: string; calibration?: Json };
        Returns: string;
      };
      create_personnel_competency_type: {
        Args: { b: string; type_name: string };
        Returns: {
          id: string;
          name: string;
        }[];
      };
      manage_employee_directory: {
        Args: {
          b: string;
          employee: string;
          expected_updated_at: string;
          operation: string;
          reason: string;
        };
        Returns: string;
      };
      manage_equipment_request: {
        Args: { expected_version: number; operation: string; r: string };
        Returns: undefined;
      };
      manage_personnel_renewal: {
        Args: {
          b: string;
          expected_version: number;
          operation: string;
          r: string;
          reason: string;
        };
        Returns: string;
      };
      operational_summary: {
        Args: { b: string; filters?: Json };
        Returns: Json;
      };
      pipeline_search_totals: {
        Args: { b: string; include_examples?: boolean; search_text?: string };
        Returns: Json;
      };
      pipeline_totals: {
        Args: { b: string; include_examples?: boolean };
        Returns: Json;
      };
      record_renewal_followup: {
        Args: {
          cert: string;
          details: Json;
          doc?: string;
          note: string;
          target: string;
        };
        Returns: string;
      };
      renewal_board_page: {
        Args: {
          b: string;
          include_examples?: boolean;
          search_text?: string;
          stage_limits?: Json;
        };
        Returns: Json;
      };
      review_import: {
        Args: { approve: boolean; n: Json; r: string; reason: string };
        Returns: undefined;
      };
      review_personnel_import: {
        Args: { approve: boolean; n: Json; r: string; reason: string };
        Returns: undefined;
      };
      save_profile_identity: {
        Args: { b: string; details: Json; profile: string };
        Returns: string;
      };
      stage_import: {
        Args: {
          b: string;
          d: string;
          f: string;
          h: string;
          items: Json;
          note: string;
          sz: number;
        };
        Returns: string;
      };
      stage_personnel_import: {
        Args: {
          b: string;
          f: string;
          h: string;
          items: Json;
          note: string;
          sz: number;
        };
        Returns: string;
      };
      transition_renewal: {
        Args: { cert: string; doc?: string; note: string; target: string };
        Returns: string;
      };
      validity_status: {
        Args: { d: string; kind?: string; v: string };
        Returns: string;
      };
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
  TableName extends (DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals;
  }
    ? keyof (DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"] &
        DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Views"])
    : never) = never,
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
    keyof DefaultSchema["Tables"] | { schema: keyof DatabaseWithoutInternals },
  TableName extends (DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals;
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"]
    : never) = never,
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
    keyof DefaultSchema["Tables"] | { schema: keyof DatabaseWithoutInternals },
  TableName extends (DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals;
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"]
    : never) = never,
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
    keyof DefaultSchema["Enums"] | { schema: keyof DatabaseWithoutInternals },
  EnumName extends (DefaultSchemaEnumNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals;
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaEnumNameOrOptions["schema"]]["Enums"]
    : never) = never,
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
  CompositeTypeName extends (PublicCompositeTypeNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals;
  }
    ? keyof DatabaseWithoutInternals[PublicCompositeTypeNameOrOptions["schema"]]["CompositeTypes"]
    : never) = never,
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
