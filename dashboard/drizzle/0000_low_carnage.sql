CREATE TABLE `engagements` (
	`id` text PRIMARY KEY NOT NULL,
	`name` text NOT NULL,
	`client` text NOT NULL,
	`chain` text NOT NULL,
	`repository` text NOT NULL,
	`commit_hash` text NOT NULL,
	`scope` text NOT NULL,
	`methodology` text NOT NULL,
	`summary` text NOT NULL,
	`start_date` text NOT NULL,
	`end_date` text NOT NULL,
	`auditors` text NOT NULL,
	`status` text NOT NULL,
	`revision` integer DEFAULT 1 NOT NULL,
	`next_finding` integer DEFAULT 1 NOT NULL,
	`next_report` integer DEFAULT 1 NOT NULL,
	`created_by` text NOT NULL,
	`created_at` text NOT NULL,
	`updated_at` text NOT NULL
);
--> statement-breakpoint
CREATE TABLE `findings` (
	`id` text PRIMARY KEY NOT NULL,
	`engagement_id` text NOT NULL,
	`number` integer NOT NULL,
	`title` text NOT NULL,
	`severity` text NOT NULL,
	`status` text NOT NULL,
	`location` text NOT NULL,
	`description` text NOT NULL,
	`impact` text NOT NULL,
	`evidence` text NOT NULL,
	`recommendation` text NOT NULL,
	`resolution` text NOT NULL,
	`revision` integer DEFAULT 1 NOT NULL,
	`created_by` text NOT NULL,
	`author` text NOT NULL,
	`updated_by` text NOT NULL,
	`created_at` text NOT NULL,
	`updated_at` text NOT NULL,
	FOREIGN KEY (`engagement_id`) REFERENCES `engagements`(`id`) ON UPDATE no action ON DELETE no action
);
--> statement-breakpoint
CREATE UNIQUE INDEX `idx_findings_engagement_number` ON `findings` (`engagement_id`,`number`);--> statement-breakpoint
CREATE TABLE `reports` (
	`id` text PRIMARY KEY NOT NULL,
	`engagement_id` text NOT NULL,
	`version` integer NOT NULL,
	`snapshot` text NOT NULL,
	`finding_count` integer NOT NULL,
	`created_by` text NOT NULL,
	`author` text NOT NULL,
	`created_at` text NOT NULL,
	FOREIGN KEY (`engagement_id`) REFERENCES `engagements`(`id`) ON UPDATE no action ON DELETE no action
);
--> statement-breakpoint
CREATE UNIQUE INDEX `idx_reports_engagement_version` ON `reports` (`engagement_id`,`version`);