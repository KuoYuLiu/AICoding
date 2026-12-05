using System;
using System.Collections.Generic;
using System.Linq;

class Program
{
    static void Main()
    {
        int n = int.Parse(Console.ReadLine());
        long ways = 0;
        for (int a = 0; a * 50 <= n; a++)
            for (int b = 0; a * 50 + b * 10 <= n; b++)
                for (int c = 0; a * 50 + b * 10 + c * 5 <= n; c++)
                    ways++;
        Console.WriteLine(ways);
    }
}
