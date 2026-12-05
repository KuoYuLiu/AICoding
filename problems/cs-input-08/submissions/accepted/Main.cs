using System;
using System.Collections.Generic;
using System.Linq;

class Program
{
    static void Main()
    {
        string[] p = Console.ReadLine().Trim().Split('/');
        int y = int.Parse(p[0]), m = int.Parse(p[1]), d = int.Parse(p[2]);
        Console.WriteLine($"{d:D2}-{m:D2}-{y}");
    }
}
