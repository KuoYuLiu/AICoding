using System;
using System.Collections.Generic;
using System.Linq;
using System.IO;

class Program
{
    static void Main()
    {
        int n = int.Parse(Console.ReadLine());
        using (var w = new BinaryWriter(File.Open("recs.bin", FileMode.Create))) {
            for (int i = 0; i < n; i++) {
                int[] p = Console.ReadLine().Split().Select(int.Parse).ToArray();
                w.Write(p[0]);
                w.Write(p[1]);
            }
        }
        Console.ReadLine();
        using (var fs = File.OpenRead("recs.bin"))
        using (var r = new BinaryReader(fs)) {
            foreach (string t in Console.ReadLine().Split()) {
                int k = int.Parse(t);
                if (k < 1 || k > n) {
                    Console.WriteLine("invalid");
                    continue;
                }
                fs.Seek((long)(k - 1) * 8, SeekOrigin.Begin);
                int id = r.ReadInt32(), score = r.ReadInt32();
                Console.WriteLine(id + " " + score);
            }
        }
    }
}
