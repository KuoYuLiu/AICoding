using System;
using System.Collections.Generic;
using System.Linq;

class Program
{
    static void Main()
    {
        Console.ReadLine();
        int[] cnt = new int[10];
        foreach (string t in Console.ReadLine().Split()) {
            long x = long.Parse(t);
            if (x == 0) cnt[0]++;
            while (x > 0) {
                cnt[x % 10]++;
                x /= 10;
            }
        }
        for (int d = 0; d < 10; d++)
            if (cnt[d] > 0) Console.WriteLine(d + " " + cnt[d]);
    }
}
