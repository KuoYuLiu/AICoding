using System;
using System.Collections.Generic;
using System.Linq;

class Program
{
    static void Main()
    {
        int[] p = Console.ReadLine().Split().Select(int.Parse).ToArray();
        int count = 0;
        long sum = 0;
        for (int n = p[0]; n <= p[1]; n++) {
            if (n < 2) continue;
            bool prime = true;
            for (int d = 2; d * d <= n; d++) {
                if (n % d == 0) {
                    prime = false;
                    break;
                }
            }
            if (prime) {
                count++;
                sum += n;
            }
        }
        Console.WriteLine(count + " " + sum);
    }
}
