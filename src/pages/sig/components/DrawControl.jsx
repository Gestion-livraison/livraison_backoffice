import MapboxDraw from "@mapbox/mapbox-gl-draw";
import { useControl } from "react-map-gl/mapbox";
import "@mapbox/mapbox-gl-draw/dist/mapbox-gl-draw.css";

export default function DrawControl(props) {
  useControl(
    () => new MapboxDraw(props),
    ({ map }) => {
      map.on("draw.create", props.onCreate);
      map.on("draw.update", props.onUpdate);
      map.on("draw.delete", props.onDelete);

      map.on("draw.create", (e) => {
        const polygon = e.features[0].geometry.coordinates[0];
        // console.log("Points du polygone:", polygon);
      });
     
    },

    ({ map }) => {
      map.off("draw.create", props.onCreate);
      map.off("draw.update", props.onUpdate);
      map.off("draw.delete", props.onDelete);
   
      map.on("draw.create", (e) => {
        const polygon = e.features[0].geometry.coordinates[0];
        // console.log("Points du polygone:", polygon);
      });
     
    },
    {
      position: props.position,
    }
  );

  return null;
}
