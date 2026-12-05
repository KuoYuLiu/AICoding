using System;
using System.Collections.Generic;
using System.Linq;

class Program
{
    static void Main()
    {
        int n = int.Parse(Console.ReadLine());
        long total = 0;
        for (int i = 0; i < n; i++) {
            long[] pq = Console.ReadLine().Split().Select(long.Parse).ToArray();
            total += pq[0] * pq[1];
        }
        Console.WriteLine(total);
        Console.WriteLine(total > 1000 ? total * 9 / 10 : total);
    }
}
