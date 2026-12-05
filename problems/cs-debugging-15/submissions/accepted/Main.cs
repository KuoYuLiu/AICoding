using System;
using System.Collections.Generic;
using System.Linq;

class Program
{
    static void Main()
    {
        long sum = 0;
        int count = 0;
        string line;
        while ((line = Console.ReadLine()) != null) {
            foreach (string t in line.Split(new[] { ' ' }, StringSplitOptions.RemoveEmptyEntries)) {
                sum += long.Parse(t);
                count++;
            }
        }
        double avg = count == 0 ? 0 : (double)sum / count;
        Console.WriteLine(count + " " + sum + " " + avg.ToString("F2"));
    }
}
