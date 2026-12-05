using System;
using System.Collections.Generic;
using System.Linq;
using System.IO;

class Program
{
    static void Main()
    {
        int n = int.Parse(Console.ReadLine()), q = int.Parse(Console.ReadLine());
        using (var w = new StreamWriter("squares.txt")) {
            for (long i = 1; i <= n; i++) w.WriteLine(i * i);
        }
        for (int k = 0; k < q; k++) {
            long[] ps = Console.ReadLine().Split().Select(long.Parse).ToArray();
            long p = ps[0], s = ps[1], no = 0;
            var page = new List<string>();
            using (var r = new StreamReader("squares.txt")) {
                string line;
                while ((line = r.ReadLine()) != null) {
                    no++;
                    if (no > (p - 1) * s && no <= p * s) page.Add(line);
                }
            }
            Console.WriteLine(page.Count == 0 ? "empty" : string.Join(" ", page));
        }
    }
}
