using System;
using System.Collections.Generic;
using System.Linq;

class Program
{
    static void Main()
    {
        string[] p = Console.ReadLine().Split();
        Console.WriteLine(p[0] + p[1]);
        Console.WriteLine(int.Parse(p[0]) + int.Parse(p[1]));
    }
}
