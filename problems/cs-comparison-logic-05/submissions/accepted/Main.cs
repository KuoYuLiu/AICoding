using System;
using System.Collections.Generic;
using System.Linq;

class Program
{
    static void Main()
    {
        int y = int.Parse(Console.ReadLine());
        Console.WriteLine((y % 4 == 0 && y % 100 != 0) || y % 400 == 0 ? "leap" : "common");
    }
}
