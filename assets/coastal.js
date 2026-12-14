window.coastalPanel=function(DATA,L,$,pane){
    let pdfURL = '';
    function page(n) {
      return pdfURL ? '<a target="_blank" rel="noopener" style="color:inherit;text-decoration:underline" href="'+pdfURL+'#page='+n+'">PDF p. '+n+' ↗</a>' : 'PDF p. '+n;
    }
    function findings(f) {
      const r=DATA.report, dir={West:L('Oeste','West'),North:L('Norte','North'),South:L('Sur','South')};
      const surface={'4':291,'7':291,'17':290};
      let h='<h3>Coastal · 14 Dec 2026</h3><p>'+L('Evaluación inicial de pasillos. No acredita clearance.','Hallway assessment. No post-remediation clearance established.')+'</p>';
      if (!f) {
        h+='<h4>'+L('Aire interior','Indoor air')+' · '+(r.normal+r.elevated)+'</h4><p>'+r.normal+L(' normales · ',' normal · ')+r.elevated+L(' elevadas',' elevated')+'</p><div style="height:9px;border-radius:8px;background:linear-gradient(to right,#43817b 85%,#d98135 85%)"></div><p>'+L('Ubicaciones con resultados elevados','Elevated sample locations')+'</p>';
      }
      for (const [key,rows] of Object.entries(r.air)) if(!f||f===key) for(const [arm,n] of rows)
        h+='<div style="padding:7px 0;border-bottom:1px solid #899b9838">'+key+' · '+dir[arm]+' — '+L('Aire elevado','Elevated air sample')+' · '+page(n)+'</div>';
      if(f&&!r.air[f]) h+='<p>'+L('Sin muestras de aire clasificadas como elevadas en la tabla.','No air samples classified as elevated in the table.')+'</p>';
      if(!f||surface[f]) h+='<p><b>'+L('Moho en superficies','Surface mold')+'</b> · '+(f||'4, 7, 17')+' · '+page(f?surface[f]:287)+'</p>';
      if(!f||f==='21') h+='<p><b>'+L('Categoría 3 · 21 Oeste','Category 3 · 21 West')+'</b><br>'+L('Alfombra positiva para coliformes y E. coli.','Carpet positive for coliforms and E. coli.')+' '+page(287)+'</p>';
      if(!f||['2','11'].includes(f)) h+='<p>'+L('Muestras de piso negativas para ambas bacterias','Flooring samples negative for both bacteria')+' · '+(f||'2, 11')+' · '+page(291)+'</p>';
      if(f) h+='<p>'+L('Inspección y fotos desde ','Inspection and photos from ')+page(r.pages[f])+'</p>';
      return h+'<details '+(pdfURL?'open':'')+'><summary>'+L('Consultar evidencia original','View original evidence')+'</summary><p>'+L('Selecciona tu copia autorizada del PDF final de 402 páginas. Se abre localmente.','Select your authorized 402-page final PDF. It stays on this device.')+'</p><input id="localCoastal" style="max-width:100%" type="file" accept="application/pdf"><p>'+page(286)+' · '+page(287)+' · '+page(288)+' · '+page(289)+' · '+page(290)+' · '+page(291)+'</p></details>';
    }
    $('envPane').addEventListener('change',function(e){
      if(e.target.id!=='localCoastal'||!e.target.files.length)return;
      const file=e.target.files[0];
      if(file.type!=='application/pdf'||file.size!==58429570){alert(L('Usa el PDF final original del 14 de diciembre.','Use the original Dec 14 final PDF.'));return;}
      if(pdfURL)URL.revokeObjectURL(pdfURL);
      pdfURL=URL.createObjectURL(file);pane();
    });
    return findings;
};
