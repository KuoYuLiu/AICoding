using System;
using System.Collections.Generic;
using System.Linq;

class Program
{
    class Clock {
        private int total;

        public Clock(int h, int m) {
            total = h * 60 + m;
        }

        public void AddMinutes(int k) {
            total = ((total + k) % 1440 + 1440) % 1440;
        }

        public override string ToString() {
            return (total / 60).ToString("D2") + ":" + (total % 60).ToString("D2");
        }
    }

    static void Main()
    {
        int[] hm = Console.ReadLine().Split().Select(int.Parse).ToArray();
        var c = new Clock(hm[0], hm[1]);
        Console.ReadLine();
        foreach (string t in Console.ReadLine().Split()) {
            c.AddMinutes(int.Parse(t));
            Console.WriteLine(c);
        }
    }
}
