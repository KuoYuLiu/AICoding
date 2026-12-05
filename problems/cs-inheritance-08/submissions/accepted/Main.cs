using System;
using System.Collections.Generic;
using System.Linq;

class Program
{
    class Counter {
        protected long count = 0;

        public virtual void Increment() {
            count++;
        }

        public long Get() {
            return count;
        }
    }

    class DoubleCounter : Counter {
        public override void Increment() {
            count += 2;
        }
    }

    class StepCounter : Counter {
        int step;

        public StepCounter(int step) {
            this.step = step;
        }

        public override void Increment() {
            count += step;
        }
    }

    static string[] T;
    static int K;

    static string Next() {
        return T[K++];
    }

    static int NextInt() {
        return int.Parse(T[K++]);
    }

    static long NextLong() {
        return long.Parse(T[K++]);
    }

    static void Main()
    {
        T = Console.In.ReadToEnd().Split((char[])null, StringSplitOptions.RemoveEmptyEntries);
        K = 0;
        int n = NextInt();
        for (int i = 0; i < n; i++) {
            string kind = Next();
            Counter c;
            if (kind == "basic") c = new Counter();
            else if (kind == "double") c = new DoubleCounter();
            else c = new StepCounter(NextInt());
            int k = NextInt();
            for (int j = 0; j < k; j++) c.Increment();
            Console.WriteLine(c.Get());
        }
    }
}
