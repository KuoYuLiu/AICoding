using System;
using System.Collections.Generic;
using System.Linq;

class Program
{
    static void Main()
    {
        int k = int.Parse(Console.ReadLine());
        double fee = 0;
        if (k > 500) { fee += (k - 500) * 3.9; k = 500; }
        if (k > 330) { fee += (k - 330) * 2.9; k = 330; }
        if (k > 120) { fee += (k - 120) * 2.1; k = 120; }
        fee += k * 1.6;
        Console.WriteLine(fee.ToString("F2"));
    }
}
