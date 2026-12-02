import React, {FC} from "react";

export type HomeSectionErrorProps = {
	message: string;
	onRetry: () => void;
};

const HomeSectionError: FC<HomeSectionErrorProps> = ({message, onRetry}) => (
	<div className="home-section-error" role="alert" aria-live="polite">
		{message}
		<div className="home-section-error__actions">
			<button type="button" className="btn btn--small" onClick={onRetry}>
				Повторить
			</button>
		</div>
	</div>
);

export default HomeSectionError;