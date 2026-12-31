# Entrega por la salida lo que suena en el ordenador (WASAPI loopback): 16 bits, estereo. Primera linea: frecuencia.
$ErrorActionPreference = 'Stop'
Add-Type -TypeDefinition @'
using System; using System.IO; using System.Text; using System.Threading; using System.Diagnostics; using System.Runtime.InteropServices;
[ComImport, Guid("A95664D2-9614-4F35-A746-DE8DB63617E6"), InterfaceType(ComInterfaceType.InterfaceIsIUnknown)] interface IEnumerador { int Enum(int a, int b, out IntPtr c); [PreserveSig] int GetDefault(int flujo, int papel, out IDispositivo d); }
[ComImport, Guid("D666063F-1587-4E43-81F1-B948E807363F"), InterfaceType(ComInterfaceType.InterfaceIsIUnknown)] interface IDispositivo { [PreserveSig] int Activate(ref Guid iid, int ctx, IntPtr p, [MarshalAs(UnmanagedType.IUnknown)] out object o); }
[ComImport, Guid("1CB9AD4C-DBFA-4c32-B178-C2F568A703B2"), InterfaceType(ComInterfaceType.InterfaceIsIUnknown)] interface ICliente {
  [PreserveSig] int Initialize(int modo, int flags, long dur, long per, IntPtr fmt, IntPtr sesion); [PreserveSig] int GetBufferSize(out uint n); [PreserveSig] int GetStreamLatency(out long n); [PreserveSig] int GetCurrentPadding(out uint n);
  [PreserveSig] int IsFormatSupported(int m, IntPtr f, out IntPtr c); [PreserveSig] int GetMixFormat(out IntPtr f); [PreserveSig] int GetDevicePeriod(out long a, out long b); [PreserveSig] int Start(); [PreserveSig] int Stop(); [PreserveSig] int Reset(); [PreserveSig] int SetEventHandle(IntPtr h); [PreserveSig] int GetService(ref Guid iid, [MarshalAs(UnmanagedType.IUnknown)] out object o); }
[ComImport, Guid("C8ADBD64-E71E-48a0-A4DE-185C395CD317"), InterfaceType(ComInterfaceType.InterfaceIsIUnknown)] interface ICaptura { [PreserveSig] int GetBuffer(out IntPtr d, out uint n, out uint flags, out long a, out long b); [PreserveSig] int ReleaseBuffer(uint n); [PreserveSig] int GetNextPacketSize(out uint n); }
public static class Sonido {
  static void Ok(int r) { if (r < 0) Marshal.ThrowExceptionForHR(r); }
  public static void Correr() {
    var en = (IEnumerador)Activator.CreateInstance(Type.GetTypeFromCLSID(new Guid("BCDE0395-E52F-467C-8E3D-C4579291692E")));
    IDispositivo d; Ok(en.GetDefault(0, 0, out d)); object o; var g = new Guid("1CB9AD4C-DBFA-4c32-B178-C2F568A703B2"); Ok(d.Activate(ref g, 23, IntPtr.Zero, out o)); var c = (ICliente)o;
    IntPtr f; Ok(c.GetMixFormat(out f)); int can = Marshal.ReadInt16(f, 2), hz = Marshal.ReadInt32(f, 4), bits = Marshal.ReadInt16(f, 14); if (bits != 32) throw new Exception("formato " + bits);
    Ok(c.Initialize(0, 0x20000, 20000000, 0, f, IntPtr.Zero)); g = new Guid("C8ADBD64-E71E-48a0-A4DE-185C395CD317"); Ok(c.GetService(ref g, out o)); var cap = (ICaptura)o; Ok(c.Start());
    try { Process.GetCurrentProcess().PriorityClass = ProcessPriorityClass.AboveNormal; } catch (Exception) { }
    var s = Console.OpenStandardOutput(); var h = Encoding.ASCII.GetBytes(hz + "\n"); s.Write(h, 0, h.Length); s.Flush();
    var reloj = Stopwatch.StartNew(); long hechos = 0; var x = new float[0];
    while (true) {
      uint n; Ok(cap.GetNextPacketSize(out n));
      while (n > 0) {
        IntPtr p; uint k, fl; long a, b; Ok(cap.GetBuffer(out p, out k, out fl, out a, out b)); int t = (int)k * can; if (x.Length < t) x = new float[t]; Marshal.Copy(p, x, 0, t); Ok(cap.ReleaseBuffer(k));
        var y = new byte[k * 4]; if ((fl & 2) == 0) for (int i = 0; i < k; i++) for (int j = 0; j < 2; j++) { float v = Math.Max(-1f, Math.Min(1f, x[i * can + (can > 1 ? j : 0)])); short q = (short)(v * 32767); y[i * 4 + j * 2] = (byte)q; y[i * 4 + j * 2 + 1] = (byte)(q >> 8); }
        s.Write(y, 0, y.Length); hechos += k; Ok(cap.GetNextPacketSize(out n));
      }
      long falta = reloj.ElapsedMilliseconds * hz / 1000 - hechos; if (falta > hz / 8) { var z = new byte[(falta - hz / 20) * 4]; s.Write(z, 0, z.Length); hechos += falta - hz / 20; } // en silencio Windows no manda nada
      s.Flush(); Thread.Sleep(15);
    }
  }
}
'@
[Sonido]::Correr()
