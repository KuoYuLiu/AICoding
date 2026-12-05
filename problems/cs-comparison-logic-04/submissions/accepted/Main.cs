using System;
using System.Collections.Generic;
using System.Linq;

class Program
{
    static void Main()
    {
        int x = int.Parse(Console.ReadLine());
        Console.WriteLine((!(x < 0)).ToString().ToLower());
        Console.WriteLine((x == 0).ToString().ToLower());
    }
}
