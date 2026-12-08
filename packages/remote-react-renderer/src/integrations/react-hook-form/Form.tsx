import {
  type FC,
  type FormEvent,
  type PropsWithChildren,
  type Ref,
} from "react";

type FormProps = {
  noValidate?: boolean;
  onSubmit?: () => void | Promise<void>;
  ref?: Ref<HTMLFormElement>;
} & PropsWithChildren;

/**
 * ReactHookForm won't send the data over onSubmit, the form state is
 * transferred over onChange. To avoid sending unnecessary data, this RemoteForm
 * sends only the onSubmit without any formData.
 */
export const Form: FC<FormProps> = (props) => {
  const {
    onSubmit: onSubmitFromProps,
    ref,
    // Remotes older than this property never send it.
    noValidate = true,
    ...rest
  } = props;

  const onSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    /*
     * React events bubble through portals, so a submit inside a Modal would
     * reach the Form the Modal sits in and submit it too. The remote Form
     * cannot stop that itself — its submit has no nativeEvent.
     */
    event.stopPropagation();
    await onSubmitFromProps?.();
  };

  return (
    <form {...rest} noValidate={noValidate} ref={ref} onSubmit={onSubmit} />
  );
};
