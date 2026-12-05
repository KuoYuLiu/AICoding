using System;
using System.Collections.Generic;
using System.Linq;

class Program
{
    static void Main()
    {
        string best = "";
        int count = 0, sum = 0, top = -1;
        string line;
        while ((line = Console.ReadLine()) != "END")
        {
            string[] p = line.Split();
            int score = int.Parse(p[1]);
            count++;
            sum += score;
            if (score > top)
            {
                top = score;
                best = p[0];
            }
        }
        Console.WriteLine(count);
        Console.WriteLine(((double)sum / count).ToString("F1"));
        Console.WriteLine(best);
    }
}
