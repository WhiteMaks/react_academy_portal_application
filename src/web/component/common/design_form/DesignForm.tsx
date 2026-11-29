import React, {FC, FormHTMLAttributes, ReactNode} from "react";

export type DesignFormProps = Omit<FormHTMLAttributes<HTMLFormElement>, "noValidate"> & {
	children: ReactNode;
};

/**
 * Продуктовая форма: validate() приложения, без нативной валидации и без автозаполнения по умолчанию.
 * Auth: FormStack + noValidate; модалки и страницы — DesignForm.
 */
const DesignForm: FC<DesignFormProps> = ({children, autoComplete = "off", ...props}) => (
	<form noValidate autoComplete={autoComplete} {...props}>
		{children}
	</form>
);

export default DesignForm;