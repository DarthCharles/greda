import type { Meta, StoryObj } from "@storybook/react-vite";
import {
  Card,
  CardHeader,
  CardTitle,
  CardDescription,
  CardContent,
  CardFooter,
  Button,
} from "../index";

const meta = {
  title: "Components/Card",
  component: Card,
  tags: ["autodocs"],
  parameters: {
    docs: {
      description: {
        component:
          "Use Card to group related content and actions. CardTitle uses the theme's title typography at the large text size. When it serves as a section heading, give it role=\"heading\" and the appropriate aria-level. Keep actions inside accessible controls.",
      },
    },
  },
} satisfies Meta<typeof Card>;
export default meta;
type Story = StoryObj<typeof meta>;
export const Default: Story = {
  render: () => (
    <Card style={{ maxWidth: 400 }}>
      <CardHeader>
        <CardTitle role="heading" aria-level={2}>Workspace</CardTitle>
        <CardDescription>A shared place for your team.</CardDescription>
      </CardHeader>
      <CardContent>
        Compose content and actions for your application.
      </CardContent>
      <CardFooter>
        <Button>Open workspace</Button>
        <Button variant="ghost">Cancel</Button>
      </CardFooter>
    </Card>
  ),
};
