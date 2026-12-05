using System;
using System.Collections.Generic;
using System.Linq;
using System.IO;

class Program
{
    static void Main()
    {
        Console.ReadLine();
        int[] a = Console.ReadLine().Split().Select(int.Parse).ToArray();
        using (var w = new BinaryWriter(File.Open("data.bin", FileMode.Create))) {
            foreach (int x in a) w.Write(x);
        }
        int best = 0;
        using (var r = new BinaryReader(File.OpenRead("data.bin"))) {
            for (int i = 0; i < a.Length; i++) {
                int x = r.ReadInt32();
                if (i == 0 || x > best) best = x;
            }
        }
        Console.WriteLine(new FileInfo("data.bin").Length);
        Console.WriteLine(best);
    }
}
