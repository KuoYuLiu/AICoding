using System;
using System.Collections.Generic;
using System.Linq;

class Program
{
    static void Main()
    {
        int t = int.Parse(Console.ReadLine());
        Console.WriteLine($"{t / 3600:D2}:{t / 60 % 60:D2}:{t % 60:D2}");
    }
}
