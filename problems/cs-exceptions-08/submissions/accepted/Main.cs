using System;
using System.Collections.Generic;
using System.Linq;

class Program
{
    static double toFahrenheit(double c) {
        if (c < -273.15) throw new ArgumentOutOfRangeException("c", "below absolute zero");
        return c * 9 / 5 + 32;
    }

    static void Main()
    {
        Console.ReadLine();
        foreach (string t in Console.ReadLine().Split()) {
            try {
                Console.WriteLine(toFahrenheit(int.Parse(t)).ToString("F1"));
            } catch (ArgumentOutOfRangeException) {
                Console.WriteLine("below absolute zero");
            }
        }
    }
}
