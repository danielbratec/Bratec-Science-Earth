const map =
    new maplibregl.Map({

        container: 'map',

        style: {

            version: 8,

            sources: {

                satellite: {

                    type: 'raster',

                    tiles: [

                        'https://services.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/{z}/{y}/{x}'
                    ],

                    tileSize: 256
                }
            },

            layers: [

                {

                    id: 'satellite-layer',

                    type: 'raster',

                    source: 'satellite'
                }
            ]
        },

        center: [0, 20],

        zoom: 2,

        pitch: 0,

        bearing: 0
    });

const loadingScreen =
    document.getElementById(
        "loadingScreen"
    );

setTimeout(() => {

    loadingScreen.style.opacity =
        "0";

    loadingScreen.style.visibility =
        "hidden";

}, 4500);

const buttons =
    document.querySelectorAll(
        ".topBtn"
    );

const undoBtn = buttons[0];

const redoBtn = buttons[1];

const rotateBtn = buttons[2];

const markerBtn = buttons[3];

const mapBtn = buttons[4];

const compassBtn = buttons[5];

const rulerBtn = buttons[6];

const imageBtn = buttons[7];

const circleButtons =
    document.querySelectorAll(
        ".circleBtn"
    );

const streetBtn =
    circleButtons[0];

const northBtn =
    circleButtons[1];

const mode3DBtn =
    circleButtons[2];

const upBtn =
    circleButtons[3];

const zoomOutBtn =
    circleButtons[4];

const zoomInBtn =
    circleButtons[5];

let rotating = false;

let rotateInterval = null;

rotateBtn.onclick = () => {

    rotating = !rotating;

    if(rotating) {

        rotateInterval =
            setInterval(() => {

                map.rotateTo(

                    map.getBearing() + 1,

                    {

                        duration: 0
                    }
                );

            }, 16);

    } else {

        clearInterval(
            rotateInterval
        );
    }
};

zoomInBtn.onclick = () => {

    map.zoomIn({
        duration: 1000
    });
};

zoomOutBtn.onclick = () => {

    map.zoomOut({
        duration: 1000
    });
};

upBtn.onclick = () => {

    map.easeTo({

        pitch:
            map.getPitch() + 10,

        duration: 1000
    });
};

mode3DBtn.onclick = () => {

    if(map.getPitch() < 40) {

        map.easeTo({

            pitch: 65,

            bearing: -20,

            duration: 2000
        });

    } else {

        map.easeTo({

            pitch: 0,

            bearing: 0,

            duration: 2000
        });
    }
};

northBtn.onclick = () => {

    map.easeTo({

        bearing: 0,

        duration: 1500
    });
};

streetBtn.onclick = () => {

    window.open(
        "https://www.mapillary.com/app/",
        "_blank"
    );
};

mapBtn.onclick = () => {

    map.flyTo({

        center: [0,20],

        zoom: 2,

        duration: 4000
    });
};

markerBtn.onclick = () => {

    const center =
        map.getCenter();

    new maplibregl.Marker()

        .setLngLat(center)

        .addTo(map);
};

compassBtn.onclick = () => {

    map.easeTo({

        bearing:
            map.getBearing() + 90,

        duration: 1200
    });
};

imageBtn.onclick = () => {

    const canvas =
        map.getCanvas();

    const image =
        canvas.toDataURL(
            "image/png"
        );

    const a =
        document.createElement("a");

    a.href = image;

    a.download =
        "bratec-science-earth.png";

    a.click();
};

undoBtn.onclick = () => {

    map.easeTo({

        center: [0,20],

        zoom: 2,

        bearing: 0,

        pitch: 0,

        duration: 2000
    });
};

redoBtn.onclick = () => {

    map.flyTo({

        center: [-46.6333,-23.5505],

        zoom: 10,

        pitch: 45,

        bearing: -20,

        duration: 5000
    });
};

document.getElementById(
    "searchInput"
).addEventListener(
    "keypress",
    async (e) => {

        if(e.key === "Enter") {

            const query =
                e.target.value;

            const response =
                await fetch(

                    `https://nominatim.openstreetmap.org/search?format=json&q=${query}`
                );

            const data =
                await response.json();

            if(data.length > 0) {

                const place =
                    data[0];

                map.flyTo({

                    center: [

                        parseFloat(
                            place.lon
                        ),

                        parseFloat(
                            place.lat
                        )
                    ],

                    zoom: 12,

                    duration: 4000
                });

                new maplibregl.Marker()

                    .setLngLat([

                        parseFloat(
                            place.lon
                        ),

                        parseFloat(
                            place.lat
                        )
                    ])

                    .addTo(map);
            }
        }
    }
);

let measuring = false;

let measurePoints = [];

let measureMarkers = [];

rulerBtn.onclick = () => {

    measuring = !measuring;

    if(measuring) {

        rulerBtn.style.background =
            "#1a73e8";

    } else {

        rulerBtn.style.background =
            "transparent";

        clearMeasurements();
    }
};

function clearMeasurements() {

    measurePoints = [];

    measureMarkers.forEach(
        marker => marker.remove()
    );

    measureMarkers = [];

    if(map.getLayer("measure-line")) {

        map.removeLayer(
            "measure-line"
        );
    }

    if(map.getSource("measure-line")) {

        map.removeSource(
            "measure-line"
        );
    }
}

map.on(
    "click",
    (e) => {

        if(!measuring) return;

        const lng =
            e.lngLat.lng;

        const lat =
            e.lngLat.lat;

        measurePoints.push([lng, lat]);

        const marker =
            new maplibregl.Marker({

                color: "#1a73e8"
            })

            .setLngLat([lng, lat])

            .addTo(map);

        measureMarkers.push(
            marker
        );

        if(measurePoints.length >= 2) {

            if(map.getLayer("measure-line")) {

                map.removeLayer(
                    "measure-line"
                );
            }

            if(map.getSource("measure-line")) {

                map.removeSource(
                    "measure-line"
                );
            }

            map.addSource(

                "measure-line",

                {

                    type: "geojson",

                    data: {

                        type: "Feature",

                        geometry: {

                            type: "LineString",

                            coordinates:
                                measurePoints
                        }
                    }
                }
            );

            map.addLayer({

                id: "measure-line",

                type: "line",

                source: "measure-line",

                paint: {

                    "line-color":
                        "#1a73e8",

                    "line-width": 4
                }
            });

            const distance =
                calculateDistance(
                    measurePoints
                );

            alert(

                "Distância: " +

                distance.toFixed(2) +

                " km"
            );
        }
    }
);

function calculateDistance(points) {

    let total = 0;

    for(
        let i = 1;
        i < points.length;
        i++
    ) {

        total += haversine(

            points[i - 1][1],
            points[i - 1][0],

            points[i][1],
            points[i][0]
        );
    }

    return total;
}

function haversine(
    lat1,
    lon1,
    lat2,
    lon2
) {

    const R = 6371;

    const dLat =
        (lat2 - lat1) *
        Math.PI / 180;

    const dLon =
        (lon2 - lon1) *
        Math.PI / 180;

    const a =

        Math.sin(dLat / 2) *
        Math.sin(dLat / 2)

        +

        Math.cos(
            lat1 * Math.PI / 180
        )

        *

        Math.cos(
            lat2 * Math.PI / 180
        )

        *

        Math.sin(dLon / 2) *
        Math.sin(dLon / 2);

    const c =
        2 *
        Math.atan2(
            Math.sqrt(a),
            Math.sqrt(1 - a)
        );

    return R * c;
}