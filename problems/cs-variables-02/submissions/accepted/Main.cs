using System;
using System.Collections.Generic;
using System.Linq;

class Program
{
    static void Main()
    {
        string[] p = Console.ReadLine().Split();
        int length = int.Parse(p[0]), width = int.Parse(p[1]);
        int area = length * width;
        int perimeter = 2 * (length + width);
        Console.WriteLine(area);
        Console.WriteLine(perimeter);
    }
}
