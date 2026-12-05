using System;
using System.Collections.Generic;
using System.Linq;

class Program
{
    static void Main()
    {
        int n = int.Parse(Console.ReadLine());
        for (int i = 0; i < n; i++) {
            var row = new List<int>();
            for (int j = 0; j < n; j++) {
                int d = Math.Min(Math.Min(i, j), Math.Min(n - 1 - i, n - 1 - j));
                row.Add(d + 1);
            }
            Console.WriteLine(string.Join(" ", row));
        }
    }
}
