using System;
using System.Collections.Generic;
using System.Linq;

class Program
{
    static void Main()
    {
        int n = int.Parse(Console.ReadLine());
        for (int i = 0; i < n; i++) {
            long c = 1;
            var row = new List<long>();
            for (int j = 0; j <= i; j++) {
                row.Add(c);
                c = c * (i - j) / (j + 1);
            }
            Console.WriteLine(string.Join(" ", row));
        }
    }
}
