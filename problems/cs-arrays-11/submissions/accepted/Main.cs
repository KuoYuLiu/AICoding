using System;
using System.Collections.Generic;
using System.Linq;

class Program
{
    static int[] ReadInts() {
        return Console.ReadLine().Split().Select(int.Parse).ToArray();
    }

    static void Main()
    {
        int n = int.Parse(Console.ReadLine());
        bool[] seen = new bool[n + 1];
        foreach (int x in ReadInts()) seen[x] = true;
        for (int v = 1; v <= n; v++)
            if (!seen[v]) Console.WriteLine(v);
    }
}
