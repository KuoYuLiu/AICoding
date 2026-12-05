using System;
using System.Collections.Generic;
using System.Linq;

class Program
{
    static void Main()
    {
        Console.ReadLine();
        int[] a = Console.ReadLine().Split().Select(int.Parse).ToArray();
        int ok = 0, bad = 0;
        long sum = 0;
        for (int i = 1; i <= a.Length; i++) {
            int x = a[i - 1];
            if (x < -50 || x > 60) {
                if (bad == 0) bad = i;
                continue;
            }
            ok++;
            sum += x;
        }
        Console.WriteLine(ok);
        Console.WriteLine(ok == 0 ? "N/A" : ((double)sum / ok).ToString("F1"));
        Console.WriteLine(bad);
    }
}
