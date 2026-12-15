import { Meta, StoryFn } from '@storybook/nextjs'
import { Button } from '@church/ui/atoms/Button'
import { Toast, toast, ToastContainer, ToastProps } from './Toast'

const typeOptions = ['info', 'success', 'warning', 'error']

const meta: Meta<ToastProps> = {
  title: 'molecules/Toast',
  component: Toast,
  decorators: [
    Story => (
      <div className="flex h-100 w-100 flex-col justify-end overflow-hidden">
        <ToastContainer />
        {Story()}
      </div>
    )
  ],
  parameters: {
    design: {
      type: 'figma',
      url: 'https://www.figma.com/design/7I9GnO3cTPpaJPOUfFsI9t/Lamb-Design-System?node-id=47-343&m=dev'
    },
    docs: {
      description: {
        component:
          'The Lamb DS `Toast`: an opaque surface box with an outlined status icon (none on `info`); at most 2 on screen, the rest queue.'
      }
    }
  },
  args: {
    variant: 'info',
    title: 'Relatório de exemplo enviado',
    description: 'O líder do grupo de exemplo foi avisado.',
    action: { label: 'Desfazer', onClick: () => undefined }
  },
  argTypes: {
    variant: {
      control: 'select',
      description: 'The content of the button',
      options: typeOptions,
      table: {
        type: { summary: typeOptions.join(',') }
      }
    },
    title: {
      control: 'text',
      description: 'The title of toast',
      table: {
        type: { summary: 'string' }
      }
    },
    description: {
      control: 'text',
      description: 'The description of toast',
      table: {
        type: { summary: 'string' }
      }
    },
    action: {
      control: false,
      description:
        'One Secondary feedback button; with it the toast closes in 8 s, without it in 5 s'
    }
  }
}

export default meta

export const Default: StoryFn<ToastProps> = args => {
  const { variant } = args
  return (
    <Button
      size="small"
      onClick={() => {
        switch (variant) {
          case 'error':
            toast.error(args)
            break
          case 'info':
            toast.info(args)
            break
          case 'success':
            toast.success(args)
            break
          default:
            toast.warning(args)
        }
      }}
    >
      Add Toast
    </Button>
  )
}

export const WithoutAction: StoryFn<ToastProps> = args => (
  <Button
    size="small"
    onClick={() => toast.success({ ...args, action: undefined })}
  >
    Add Toast
  </Button>
)

export const CustomDuration: StoryFn<ToastProps> = args => (
  <Button
    size="small"
    onClick={() =>
      toast.success({ ...args, action: undefined, autoClose: 4000 })
    }
  >
    Add Toast (4 s)
  </Button>
)
