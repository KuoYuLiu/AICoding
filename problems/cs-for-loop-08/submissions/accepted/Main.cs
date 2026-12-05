using System;
using System.Collections.Generic;
using System.Linq;

class Program
{
    static void Main()
    {
        int n = int.Parse(Console.ReadLine());
        var fs = new List<int>();
        for (int i = 1; i <= n; i++)
            if (n % i == 0) fs.Add(i);
        Console.WriteLine(string.Join(" ", fs));
        Console.WriteLine(fs.Count);
    }
}
