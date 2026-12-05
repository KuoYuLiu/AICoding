using System;
using System.Collections.Generic;
using System.Linq;

class Program
{
    static void Main()
    {
        string[] tokens = Console.In.ReadToEnd().Split(new[] { ' ', '\n', '\r' }, StringSplitOptions.RemoveEmptyEntries);
        long sum = 0;
        int count = 0;
        foreach (string t in tokens) {
            long x = long.Parse(t);
            if (x == 0) break;
            count++;
            sum += x;
        }
        Console.WriteLine(count + " " + sum);
    }
}
