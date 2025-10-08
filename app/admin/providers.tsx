"use client";

import { MantineProvider } from "@mantine/core";
import { Notifications } from "@mantine/notifications";

type Props = {
  children: React.ReactNode;
};

export default function AdminProviders({ children }: Props) {
  return (
    <MantineProvider defaultColorScheme="light">
      <Notifications position="top-right" />
      {children}
    </MantineProvider>
  );
}
