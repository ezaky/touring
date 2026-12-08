import * as _ from "lodash-es";
import EntityForm from "../pepits/entities/EntityForm";
import { EntityFormProps } from '../pepits/entities/EntityDefs';
import { EntityField } from "shared/pepits/entities/EntityField";
import { msg, str } from '@lit/localize';
import { Entity } from "shared/pepits/entities/QueryDefs";
import { DialogSubmitSpec } from "../pepits/components/DialogDefs";
import DateUtil from "../pepits/util/DateUtil";

const TourStopEntityType = "touring.tourStop";

export interface TourStopFormProps extends EntityFormProps {
    performerId,
    tourStops: Entity[]
}
export default class TourStopForm extends EntityForm<TourStopFormProps> {
    initProps(props: EntityFormProps): void {
        props.entityType = TourStopEntityType;
        props.fields = [
            {
                name: "place_id",
                label: msg("City"),
                formField: {
                    moduleKey: "performers/GeoPlaceFormField"
                }
            },
            {
                name: "$date_range",
                label: msg("Stop Dates"),
                formField: {
                    moduleKey: "pepits/forms/DateRangeFormField",
                    attributes: {
                        "disable-past": true,
                        "hint": msg("Select start and end dates (click twice for a single date).")
                    }
                },
                isRequired: true
            }
        ];
        super.initProps(props);
    }
    async loadData() {
        const result = await super.loadData();
        if (this.isForEditing()) {
            const entity = this.getEntity();
            entity["$date_range"] = {from: entity.start_date, to: entity.end_date};
        }
        return result;
    }
    protected getQueryFieldNames(fields: EntityField[]): string[] {
        return ["place_id", "start_date", "end_date"];
    }
    async onSubmit(submitSpec: DialogSubmitSpec) {
        const dateRange = submitSpec.values["$date_range"];
        for (let tourStop of this.props.tourStops) {
            if (this.isForEditing() && tourStop.id == this.getEntityId()) {
                continue;
            }
            if (tourStop.start_date <= dateRange.to && tourStop.end_date >= dateRange.from) {
                const error = msg(str`These dates are overlapping the stop in ${tourStop.place.name} (${DateUtil.formatDateRange(tourStop.start_date, tourStop.end_date)})`);
                submitSpec.form.setFieldError("$date_range", error);
                throw null;
            }
        }
        return super.onSubmit(submitSpec);
    }
    protected getCreationEntity(newEntity: Entity): Entity {
        newEntity = {...newEntity};
        newEntity.performer_id = this.props.performerId;
        this._adjustRangeFields(newEntity);
        return newEntity;
    }
    protected getUpdateEntity(entity: Entity): Entity {
        entity = {...super.getUpdateEntity(entity)};
        this._adjustRangeFields(entity);
        return entity;
    }
    private _adjustRangeFields(entity: Entity) {
        const range = entity["$date_range"];
        delete entity["$date_range"];
        if (range) {
            entity.start_date = range.from;
            entity.end_date = range.to;            
        }
    }
}
customElements.define("tour-stop-form", TourStopForm);