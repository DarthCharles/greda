import type { Meta, StoryObj } from "@storybook/react-vite";
import {
  Button,
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from "../index";

const meta = {
  title: "Components/Card",
  component: Card,
  argTypes: {
    className: {
      description: "Layout and position classes, such as width or grid placement. Each card part also accepts className.",
      control: "text",
    },
    children: {
      description: "Card parts or your own content.",
      control: false,
    },
  },
  parameters: {
    docs: {
      description: {
        component:
          "Use Card to group related content and actions. Compose it from CardHeader, CardTitle, CardDescription, CardContent, and CardFooter. When CardTitle serves as a section heading, give it role=\"heading\" and the appropriate aria-level. The card itself is not interactive; put actions in buttons or links inside it.",
      },
    },
  },
} satisfies Meta<typeof Card>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {
  render: (args) => (
    <Card {...args} style={{ maxWidth: 400 }}>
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
