import React, {FC} from "react";
import {Link} from "react-router-dom";

const QuickActionsWidget: FC = () => (
	<section className="dashboard-panel" aria-labelledby="home-quick-actions">
		<div className="dashboard-panel__head">
			<h3 className="dashboard-panel__title" id="home-quick-actions">
				Быстрое действие
			</h3>
		</div>
		<div className="quick-actions" role="group" aria-label="Быстрые действия">
			<Link className="quick-actions__item" to="/athletes?create=1">
				<span className="quick-actions__icon" aria-hidden="true">
					＋
				</span>
				Новый спортсмен
			</Link>
			<Link className="quick-actions__item" to="/coaches?create=1">
				<span className="quick-actions__icon" aria-hidden="true">
					♟
				</span>
				Новый тренер
			</Link>
			<Link className="quick-actions__item" to="/gyms?create=1">
				<span className="quick-actions__icon" aria-hidden="true">
					▦
				</span>
				Новый филиал
			</Link>
			<Link className="quick-actions__item" to="/groups?create=1">
				<span className="quick-actions__icon" aria-hidden="true">
					◉
				</span>
				Создать группу
			</Link>
		</div>
	</section>
);

export default QuickActionsWidget;