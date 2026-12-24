CREATE TABLE `room_products` (
	`id` text PRIMARY KEY NOT NULL,
	`room_id` text NOT NULL,
	`product_id` text NOT NULL,
	FOREIGN KEY (`room_id`) REFERENCES `rooms`(`id`) ON UPDATE no action ON DELETE no action,
	FOREIGN KEY (`product_id`) REFERENCES `products`(`id`) ON UPDATE no action ON DELETE no action
);
--> statement-breakpoint
CREATE UNIQUE INDEX `room_products_uq` ON `room_products` (`room_id`,`product_id`);--> statement-breakpoint
CREATE INDEX `room_products_product_idx` ON `room_products` (`product_id`);--> statement-breakpoint
CREATE TABLE `rooms` (
	`id` text PRIMARY KEY NOT NULL,
	`slug` text NOT NULL,
	`title` text NOT NULL,
	`summary` text DEFAULT '' NOT NULL,
	`status` text DEFAULT 'draft' NOT NULL,
	`position` integer DEFAULT 0 NOT NULL,
	`cover` text NOT NULL,
	`phone_cover` text,
	`spots` text DEFAULT '[]' NOT NULL,
	`photos` text DEFAULT '[]' NOT NULL,
	`created_at` integer NOT NULL,
	`updated_at` integer NOT NULL,
	`deleted_at` integer
);
--> statement-breakpoint
CREATE UNIQUE INDEX `rooms_slug_uq` ON `rooms` (`slug`);--> statement-breakpoint
CREATE INDEX `rooms_list_idx` ON `rooms` (`deleted_at`,`status`,`position`);--> statement-breakpoint
CREATE INDEX `rooms_admin_idx` ON `rooms` (`deleted_at`,`position`);