// SPDX-License-Identifier: GPL-3.0-only
// Sólo consulta el repositorio público. No lee novelas, credenciales ni archivos locales.
using System;
using System.Drawing;
using System.Net;
using System.Text;
using System.Windows.Forms;
using System.Web.Script.Serialization;
using System.Threading.Tasks;
class Monitor : Form {
 const string api="https://api.github.com/repos/manuelantgonzc74/-Tramindigo-360/actions/runs";
 readonly TextBox output = new TextBox {Multiline=true,ReadOnly=true,ScrollBars=ScrollBars.Vertical,Dock=DockStyle.Fill,BackColor=Color.FromArgb(31,29,51),ForeColor=Color.White,Font=new Font("Segoe UI",11),BorderStyle=BorderStyle.None};
 readonly Label info=new Label{Dock=DockStyle.Bottom,Height=42,ForeColor=Color.Aquamarine};
 readonly Timer timer=new Timer{Interval=75000};
 public class Run {public long id; public string head_sha,status,conclusion; public Job[] jobs; public Run[] workflow_runs; }
 public class Step {public string name,status,conclusion;}
 public class Job:Step { public Step[] steps; }
 async Task<Run> Read(string path){
  using(var web=new WebClient()){
   web.Headers["User-Agent"]="Tramindigo-Build-Monitor";
   web.Encoding=Encoding.UTF8;
   return new JavaScriptSerializer().Deserialize<Run>(await web.DownloadStringTaskAsync(new Uri(api+path)));
  }
 }
 string State(string s,string result){
  switch(result??s){
   case "success":return "Correcto";case "failure":return "Error";case "in_progress":return "En curso";case "queued":return "En cola";case "skipped":return "Omitido";case "cancelled":return "Cancelado";default:return result??s;
  }
 }
 async void UpdateBuild(){
  timer.Stop();
  info.Text="Consultando GitHub Actions...";
  try{
   var runs=(await Read("?branch=desarrollo%2F5.3.0&per_page=1")).workflow_runs;
   if(runs.Length==0)output.Text="Esperando la primera compilación en desarrollo/5.3.0";
   else{
    var r=runs[0];
    var b=new StringBuilder();
    b.AppendLine("Ejecución "+r.id+"   ·   "+r.head_sha.Substring(0,8)+"   ·   "+State(r.status,r.conclusion));
    foreach(var job in (await Read("/"+r.id+"/jobs?per_page=30")).jobs){
     b.AppendLine().AppendLine(job.name+"   —   "+State(job.status,job.conclusion));
     foreach(var step in job.steps??new Step[0])b.AppendLine("    "+State(step.status,step.conclusion)+"    "+step.name);
    }
    string next=b.ToString();
    if(output.Text!=next)output.Text=next;
   }
   info.Text="Actualizado "+DateTime.Now.ToLongTimeString()+"  ·  GitHub público  ·  Cada 75 segundos";
  }catch(Exception e){info.Text="Sin actualizar. Se reintentará. "+e.Message;}
  finally{if(!IsDisposed)timer.Start();}
 }
 Monitor(){
  Text="Tramíndigo 5.3.0   /   Compilaciones";ClientSize=new Size(740,650);Padding=new Padding(18);
  BackColor=output.BackColor;Font=new Font("Segoe UI",10);
  Controls.Add(output);Controls.Add(info);timer.Tick+=(s,e)=>UpdateBuild();Shown+=(s,e)=>UpdateBuild();
  FormClosed+=(s,e)=>timer.Dispose();
 }
 [STAThread]static void Main(){ServicePointManager.SecurityProtocol=SecurityProtocolType.Tls12;Application.EnableVisualStyles();Application.Run(new Monitor());}
}
