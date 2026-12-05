using System;
using System.Collections.Generic;
using System.Linq;

class Program
{
    static void Main()
    {
        int score = 0;
        string[] p = Console.ReadLine().Split();
        for (int i = 0; i < 3; i++)
        {
            score += int.Parse(p[i]);
            Console.WriteLine(score);
        }
    }
}
