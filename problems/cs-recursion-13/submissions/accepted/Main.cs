using System;
using System.Collections.Generic;
using System.Linq;

class Program
{
    static int n;
    static int[] cur;
    static bool[] used;

    static void perm(int depth) {
        if (depth == n) {
            Console.WriteLine(string.Join(" ", cur));
            return;
        }
        for (int v = 1; v <= n; v++) {
            if (used[v]) continue;
            used[v] = true;
            cur[depth] = v;
            perm(depth + 1);
            used[v] = false;
        }
    }

    static void Main()
    {
        n = int.Parse(Console.ReadLine());
        cur = new int[n];
        used = new bool[n + 1];
        perm(0);
    }
}
