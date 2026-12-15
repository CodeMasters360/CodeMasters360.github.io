var rows = 1;
const fruits = [];
var is_it_first = true;

var delta = 0;
var sssec = 0;
var today = 0;
var time = 0;
var th = 0;
var tm = 0;
var ts = 0;
var delta = 0;
function myFunction1() {
  document.body.scrollTop = document.documentElement.scrollTop += 125;
}
function myFunction2() {
  document.body.scrollTop = document.documentElement.scrollTop -= 125;
}
function myFunction() {
  temp1 = document.getElementById("first").value;
  if (is_it_first && temp1 != "") {
    rows = document.getElementById("first").value;
    fruits.push(rows);
    is_it_first = false;
    myFunction();
  } else {
    var table = document.getElementById("myTable");
    var row = table.insertRow(-1);
    row.className = rows;
    var cell1 = row.insertCell(0);
    var cell2 = row.insertCell(1);
    var cell3 = row.insertCell(2);

    //alert(temp1)
    fruits.push(rows);
    var cell4 = row.insertCell(3);
    cell1.innerHTML = rows;

    cell2.innerHTML =
      '<select id="i' +
      rows +
      '" name="cars1" num1="cars1"><option value="none" selected disabled hidden>انتخاب کنید</option><option value="1">1</option><option value="2">2</option><option value="3">3</option><option value="4">4</option><option value="0">سفید</option></select>';
    cell3.innerHTML =
      '<select id="ii' +
      rows +
      '" name="cars2" num2="cars2"><option value="none" selected disabled hidden>انتخاب کنید</option><option value="1">1</option><option value="2">2</option><option value="3">3</option><option value="4">4</option></select>';
    cell4.innerHTML =
      '<input type="button" class="button-28" value="حذف" onclick="SomeDeleteRowFunction(this)">';
    rows++;
  }
}

function result() {
  let corrects = 0;
  let falseanswers = 0;
  let white = 0;
  let perc = 0;
  let qunumber = fruits.length;

  //let mytime=(parseInt(minit.innerHTML)*60)+parseInt(seconds.innerHTML);
  var qu = document.getElementById("qu");
  qu.innerHTML = fruits.length;

  //alert(mytime);

  for (let i = 0; i < fruits.length; i++) {
    var pars = fruits[i];
    pars = "i" + pars;
    var select1 = document.getElementById(pars);
    //var value1 = select1.options[select1.selectedIndex].value;
    var value1 = select1.value;
    pars = fruits[i];
    pars = "ii" + pars;
    //alert(pars);
    var select2 = document.getElementById(pars);
    //var value2 = select2.options[select2.selectedIndex].value;
    var value2 = select2.value;

    if (value2 == "none") {
      alert("همه پاسخ ها را وارد کنید");
      return;
    }

    if (value2 == value1 && value1 != "none") {
      corrects++;
    }

    if (value1 == "none" || value1 == "0") {
      white++;
    }
  }
  falseanswers = qunumber - white - corrects;

  perc = ((corrects * 3 - falseanswers) * 100) / (qunumber * 3);
  perc=perc.toFixed(2);
  let perc1 = (corrects * 100) / qunumber;
  perc1=perc1.toFixed(2);
  var fa1 = document.getElementById("fa1");

  fa1.innerHTML = falseanswers;

  var tr1 = document.getElementById("tr1");

  tr1.innerHTML = corrects;
  var wh1 = document.getElementById("wh1");

  wh1.innerHTML = white;

  var pe1 = document.getElementById("pe1");
  pe1.innerHTML = perc;

  var pe2 = document.getElementById("pe2");
  pe2.innerHTML = perc1;

  var t1 = document.getElementById("t1");

  t1.innerHTML = delta;

  var t2 = document.getElementById("t2");

  t2.innerHTML = sssec;

  /*
  var country_select = document.querySelector("#cars1");
  var country_code = country_select.options[country_select.selectedIndex].getAttribute('value');
  alert(country_code);
*/
  /*
    table1=document.getElementById('myTable');
    var type = table1.rows[1].cells[1].querySelector("[selected]").innerHTML;
    //var x=$("#cars1").val()
    document.getElementById('nomre').textContent=type;

  var table = document.getElementById("myTable");
  for (var r = 1, n = table.rows.length; r < n; r++) {
    var e = table.rows[r].cells[1];
    var select = document.getElementById("cars2");
    var select = e;
    var val = select.options[select.selectedIndex].value;
    alert(e);
  }
*/
}

function SomeDeleteRowFunction(o) {
  var listid = o.parentElement.parentElement.className;
  listid = parseInt(listid);
  //listid=listid.toString();
  var index = fruits.indexOf(listid);
  //alert(index);
  fruits.splice(index, 1);

  var p = o.parentNode.parentNode;
  p.parentNode.removeChild(p);

  /*
  for (i = 0; i < fruits.length; i++)
  alert((i+1) + ": " + fruits[i]);
*/
}

function myFunction3() {
  let text;
  if (confirm("اطلاعات حذف شود؟") == true) {
    location.reload();
  }
}
/*
var today = 0;
var time = 0;
var th=0;
var tm=0;
var ts=0;
*/
function starttime() {
  today = new Date();
  time = today.getHours() + ":" + today.getMinutes() + ":" + today.getSeconds();
  th = today.getHours();
  tm = today.getMinutes();
  ts = today.getSeconds();
  alert(time);
}

function stoptime() {
  //starttime();
  //alert(th);
  var today2 = new Date();
  var time2 =
    today2.getHours() + ":" + today2.getMinutes() + ":" + today2.getSeconds();
  var th2 = today2.getHours();
  var tm2 = today2.getMinutes();
  var ts2 = today2.getSeconds();
  var t9 = th2 - th;
  if (t9 < 0) {
    t9 = t9 + 24;
  }
  var t8 = tm2 - tm;
  if (t8 < 0) {
    t8 = t8 + 60;
  }

  var t7 = ts2 - ts;
  if (t7 < 0) {
    t7 = t7 + 60;
  }
  delta = t9 + ":" + t8 + ":" + t7;
  alert(delta);
  sssec = ((t9 * 3600) + (t8 * 60) + (t7)) / (fruits.length);
  sssec=sssec.toFixed(2)
}


setInterval(showTime, 1000);
function showTime() {
    let timex = new Date();
    let hour = timex.getHours();
    let min = timex.getMinutes();
    let sec = timex.getSeconds();
    am_pm = "AM";
 
    if (hour > 12) {
        hour -= 12;
        am_pm = "PM";
    }
    if (hour == 0) {
        hr = 12;
        am_pm = "AM";
    }
 
    hour = hour < 10 ? "0" + hour : hour;
    min = min < 10 ? "0" + min : min;
    sec = sec < 10 ? "0" + sec : sec;
 
    let currentTime = hour + ":"
            + min + ":" + sec ;
 
    document.getElementById("clock")
            .innerHTML = currentTime;
}
showTime();

