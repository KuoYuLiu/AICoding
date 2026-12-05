using System;
using System.Collections.Generic;
using System.Linq;

class Program
{
    static void Main()
    {
        string a = Console.ReadLine().Trim(), b = Console.ReadLine().Trim();
        int n = Math.Max(a.Length, b.Length);
        int[] d = new int[n + 1];
        for (int i = 0; i < n; i++) {
            int x = i < a.Length ? a[a.Length - 1 - i] - '0' : 0;
            int y = i < b.Length ? b[b.Length - 1 - i] - '0' : 0;
            d[i] += x + y;
            d[i + 1] += d[i] / 10;
            d[i] %= 10;
        }
        var sb = new System.Text.StringBuilder();
        for (int i = d[n] > 0 ? n : n - 1; i >= 0; i--) sb.Append(d[i]);
        Console.WriteLine(sb.ToString());
    }
}
