using System;
using System.Collections.Generic;
using System.Linq;

class Program
{
    static int n, k, total = 0;
    static int[] cur;

    static void choose(int start, int depth) {
        if (depth == k) {
            Console.WriteLine(string.Join(" ", cur));
            total++;
            return;
        }
        for (int v = start; v <= n; v++) {
            cur[depth] = v;
            choose(v + 1, depth + 1);
        }
    }

    static void Main()
    {
        int[] p = Console.ReadLine().Split().Select(int.Parse).ToArray();
        n = p[0];
        k = p[1];
        cur = new int[k];
        choose(1, 0);
        Console.WriteLine(total);
    }
}
