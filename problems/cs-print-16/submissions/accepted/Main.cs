using System;
using System.Collections.Generic;
using System.Linq;

class Program
{
    static void Main()
    {
        string[] p = Console.ReadLine().Split();
        int w = int.Parse(p[0]), d = int.Parse(p[1]);
        Console.WriteLine("Su Mo Tu We Th Fr Sa");
        string line = new string(' ', 3 * w);
        for (int day = 1; day <= d; day++)
        {
            int col = (w + day - 1) % 7;
            line += day.ToString().PadLeft(2);
            if (col == 6 || day == d)
            {
                Console.WriteLine(line);
                line = "";
            }
            else line += " ";
        }
    }
}
