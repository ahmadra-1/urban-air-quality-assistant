const $ = id => document.getElementById(id);
let chart;

function aqiDescription(value) {
  if (value <= 20) return ["Good", "Air quality is very good. Enjoy normal outdoor activities.", "Good"];
  if (value <= 40) return ["Fair", "Air quality is acceptable. Unusually sensitive people should consider reducing prolonged outdoor exertion.", "Fair"];
  if (value <= 60) return ["Moderate", "Sensitive people may wish to limit prolonged outdoor exertion.", "Moderate"];
  if (value <= 80) return ["Poor", "Consider reducing prolonged outdoor activity, especially if you are sensitive to air pollution.", "Poor"];
  if (value <= 100) return ["Very poor", "Reduce outdoor exertion. Sensitive groups should take extra care.", "Very poor"];
  return ["Extremely poor", "Avoid strenuous outdoor activity and follow local health advisories.", "Severe"];
}
function setStatus(message, error=false){$("status").textContent=message;$("status").classList.toggle("error",error)}
function number(value){return Number.isFinite(value)?value.toFixed(1):"--"}
function currentIndex(times, values, currentTime){
  if(!times || !values) return -1;
  let best=0, diff=Infinity;
  times.forEach((t,i)=>{const d=Math.abs(new Date(t)-new Date(currentTime));if(d<diff){diff=d;best=i}});
  return best;
}
async function loadCity(city){
  setStatus(`Searching for ${city}…`);
  try{
    const geoRes=await fetch(`https://geocoding-api.open-meteo.com/v1/search?name=${encodeURIComponent(city)}&count=1&language=en&format=json`);
    if(!geoRes.ok) throw new Error("Could not reach the city search service.");
    const geo=await geoRes.json();
    if(!geo.results?.length) throw new Error("City not found. Check the spelling and try again.");
    const place=geo.results[0], label=[place.name,place.admin1,place.country].filter(Boolean).join(", ");
    $("cityName").textContent=label;$("coordinates").textContent=`${place.latitude.toFixed(3)}° N, ${place.longitude.toFixed(3)}° E`;
    setStatus(`Fetching air quality data for ${label}…`);
    const params=new URLSearchParams({latitude:place.latitude,longitude:place.longitude,current:"european_aqi,pm2_5,pm10,carbon_monoxide,nitrogen_dioxide,ozone,sulphur_dioxide",hourly:"european_aqi",forecast_days:"2",timezone:"auto"});
    const res=await fetch(`https://air-quality-api.open-meteo.com/v1/air-quality?${params}`);
    if(!res.ok) throw new Error("Air quality service is temporarily unavailable.");
    const data=await res.json(), c=data.current||{}, h=data.hourly||{};
    if(c.european_aqi==null) throw new Error("No current AQI reading is available for this location.");
    const aqi=Math.round(c.european_aqi), desc=aqiDescription(aqi);
    $("aqiValue").textContent=aqi;$("aqiLabel").textContent=desc[0];$("aqiMessage").textContent=desc[1];$("aqiPill").textContent=desc[2];
    $("meterFill").style.width=`${Math.min(100,aqi)}%`;
    $("pm25").textContent=number(c.pm2_5);$("pm10").textContent=number(c.pm10);
    $("co").textContent=number(c.carbon_monoxide);$("no2").textContent=number(c.nitrogen_dioxide);
    $("o3").textContent=number(c.ozone);$("so2").textContent=number(c.sulphur_dioxide);
    $("updatedAt").textContent=`Updated: ${new Date(c.time||Date.now()).toLocaleString()}`;
    $("adviceTitle").textContent=`${desc[0]} air quality — take care`;
    $("adviceText").textContent=desc[1]+" Children, older adults and people with heart or lung conditions should follow their clinician’s advice and local public-health alerts.";
    drawChart(h.time||[],h.european_aqi||[],c.time);
    setStatus(`Showing the latest available readings for ${label}.`);
  }catch(err){setStatus(err.message||"Something went wrong. Please try again.",true)}
}
function drawChart(times,values,currentTime){
  const start=currentIndex(times,values,currentTime);
  const labels=[],points=[];
  for(let i=Math.max(0,start);i<Math.min(times.length,Math.max(0,start)+24);i++){
    labels.push(new Date(times[i]).toLocaleTimeString([],{hour:"numeric"}));points.push(values[i]);
  }
  const ctx=$("forecastChart").getContext("2d");
  if(chart)chart.destroy();
  chart=new Chart(ctx,{type:"line",data:{labels,datasets:[{label:"European AQI",data:points,borderColor:"#0d9488",backgroundColor:"rgba(13,148,136,.12)",fill:true,tension:.35,pointRadius:2,pointHoverRadius:5,borderWidth:2}]},options:{responsive:true,maintainAspectRatio:false,plugins:{legend:{display:false},tooltip:{callbacks:{label:c=>` AQI: ${c.parsed.y}`}}},scales:{x:{grid:{display:false},ticks:{maxTicksLimit:8,color:"#829692",font:{size:10}}},y:{beginAtZero:true,grid:{color:"rgba(130,150,145,.15)"},ticks:{color:"#829692",font:{size:10}}}}}});
}
$("searchForm").addEventListener("submit",e=>{e.preventDefault();const city=$("cityInput").value.trim();if(city)loadCity(city)});
$("refreshBtn").addEventListener("click",()=>loadCity($("cityName").textContent.split(",")[0]));
$("themeBtn").addEventListener("click",()=>{document.body.classList.toggle("dark");$("themeBtn").textContent=document.body.classList.contains("dark")?"☀":"☾"});
loadCity("Lucknow");