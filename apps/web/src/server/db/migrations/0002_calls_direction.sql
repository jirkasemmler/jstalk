PRAGMA foreign_keys=OFF;--> statement-breakpoint
CREATE TABLE `__new_calls` (
	`id` text PRIMARY KEY NOT NULL,
	`seq` integer NOT NULL,
	`customer_id` text NOT NULL,
	`direction` text DEFAULT 'incoming' NOT NULL,
	`type` text NOT NULL,
	`started_at` integer NOT NULL,
	`duration_seconds` integer,
	`operator_id` text,
	`note` text,
	`case_id` text,
	`created_at` integer NOT NULL,
	FOREIGN KEY (`customer_id`) REFERENCES `customers`(`id`) ON UPDATE no action ON DELETE no action,
	FOREIGN KEY (`operator_id`) REFERENCES `user`(`id`) ON UPDATE no action ON DELETE no action,
	FOREIGN KEY (`case_id`) REFERENCES `cases`(`id`) ON UPDATE no action ON DELETE no action,
	CONSTRAINT "calls_answered_fields" CHECK(("__new_calls"."direction" = 'incoming' AND "__new_calls"."type" = 'answered' AND "__new_calls"."duration_seconds" IS NOT NULL AND "__new_calls"."duration_seconds" >= 0)
        OR ("__new_calls"."direction" = 'incoming' AND "__new_calls"."type" = 'missed' AND "__new_calls"."duration_seconds" IS NULL AND "__new_calls"."operator_id" IS NULL AND "__new_calls"."note" IS NULL)
        OR ("__new_calls"."direction" = 'incoming' AND "__new_calls"."type" = 'voicemail' AND "__new_calls"."duration_seconds" IS NULL AND "__new_calls"."operator_id" IS NULL)
        OR ("__new_calls"."direction" = 'outgoing' AND "__new_calls"."type" IN ('answered', 'no_answer') AND "__new_calls"."duration_seconds" IS NULL AND "__new_calls"."operator_id" IS NOT NULL))
);
--> statement-breakpoint
INSERT INTO `__new_calls`("id", "seq", "customer_id", "direction", "type", "started_at", "duration_seconds", "operator_id", "note", "case_id", "created_at") SELECT "id", "seq", "customer_id", 'incoming', "type", "started_at", "duration_seconds", "operator_id", "note", "case_id", "created_at" FROM `calls`;--> statement-breakpoint
DROP TABLE `calls`;--> statement-breakpoint
ALTER TABLE `__new_calls` RENAME TO `calls`;--> statement-breakpoint
PRAGMA foreign_keys=ON;--> statement-breakpoint
CREATE UNIQUE INDEX `calls_seq_unique` ON `calls` (`seq`);--> statement-breakpoint
CREATE INDEX `calls_customer_started_idx` ON `calls` (`customer_id`,`started_at`);