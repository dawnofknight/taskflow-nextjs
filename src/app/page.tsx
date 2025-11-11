import Link from 'next/link'
import { Button } from '@/components/ui/button'
import { Container, Header, Main, Section } from '@/components/ui/layout'
import { CheckCircle, Clock, Users, BarChart3, ArrowRight, Shield, Zap } from 'lucide-react'

export default function HomePage() {
  return (
    <div className="min-h-screen bg-white">
      {/* Hero Section */}
      <Header className="bg-white border-b border-gray-200">
        <Container>
          <div className="flex items-center justify-between py-4">
            <div className="flex items-center space-x-2">
              <CheckCircle className="h-8 w-8 text-blue-600" />
              <span className="text-xl font-bold text-gray-900">TaskFlow</span>
            </div>
            <div className="flex items-center space-x-4">
              <Link href="/login">
                <Button variant="outline">Sign In</Button>
              </Link>
              <Link href="/signup">
                <Button>Get Started</Button>
              </Link>
            </div>
          </div>
        </Container>
      </Header>

      <Main>
        {/* Hero */}
        <Section spacing="xl" className="bg-gradient-to-br from-blue-50 to-indigo-100">
          <Container className="text-center">
            <div className="max-w-4xl mx-auto">
              <h1 className="text-5xl font-bold text-gray-900 mb-6">
                Manage Your Tasks with
                <span className="text-blue-600"> Ease</span>
              </h1>
              <p className="text-xl text-gray-600 mb-8 max-w-2xl mx-auto">
                TaskFlow helps you organize, track, and complete your tasks efficiently. 
                From simple to-do lists to complex project management, we've got you covered.
              </p>
              <div className="flex items-center justify-center space-x-4">
                <Link href="/signup">
                  <Button size="lg" className="text-lg px-8 py-3">
                    Start Free Trial
                    <ArrowRight className="ml-2 h-5 w-5" />
                  </Button>
                </Link>
                <Link href="/login">
                  <Button variant="outline" size="lg" className="text-lg px-8 py-3">
                    Sign In
                  </Button>
                </Link>
              </div>
            </div>
          </Container>
        </Section>

        {/* Features */}
        <Section spacing="xl">
          <Container>
            <div className="text-center mb-16">
              <h2 className="text-4xl font-bold text-gray-900 mb-4">
                Everything You Need to Stay Organized
              </h2>
              <p className="text-xl text-gray-600 max-w-2xl mx-auto">
                Powerful features designed to boost your productivity and keep your projects on track.
              </p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
              <div className="text-center p-6 rounded-lg bg-white border border-gray-200 hover:shadow-lg transition-shadow">
                <div className="w-16 h-16 bg-blue-100 rounded-full flex items-center justify-center mx-auto mb-4">
                  <CheckCircle className="h-8 w-8 text-blue-600" />
                </div>
                <h3 className="text-xl font-semibold text-gray-900 mb-3">Task Management</h3>
                <p className="text-gray-600">
                  Create, organize, and track tasks with powerful features like status tracking, priorities, and deadlines.
                </p>
              </div>

              <div className="text-center p-6 rounded-lg bg-white border border-gray-200 hover:shadow-lg transition-shadow">
                <div className="w-16 h-16 bg-green-100 rounded-full flex items-center justify-center mx-auto mb-4">
                  <Clock className="h-8 w-8 text-green-600" />
                </div>
                <h3 className="text-xl font-semibold text-gray-900 mb-3">Time Tracking</h3>
                <p className="text-gray-600">
                  Monitor your progress and see how much time you're spending on different tasks and projects.
                </p>
              </div>

              <div className="text-center p-6 rounded-lg bg-white border border-gray-200 hover:shadow-lg transition-shadow">
                <div className="w-16 h-16 bg-purple-100 rounded-full flex items-center justify-center mx-auto mb-4">
                  <Users className="h-8 w-8 text-purple-600" />
                </div>
                <h3 className="text-xl font-semibold text-gray-900 mb-3">Team Collaboration</h3>
                <p className="text-gray-600">
                  Work together seamlessly with your team. Share tasks, assign responsibilities, and stay synchronized.
                </p>
              </div>

              <div className="text-center p-6 rounded-lg bg-white border border-gray-200 hover:shadow-lg transition-shadow">
                <div className="w-16 h-16 bg-orange-100 rounded-full flex items-center justify-center mx-auto mb-4">
                  <BarChart3 className="h-8 w-8 text-orange-600" />
                </div>
                <h3 className="text-xl font-semibold text-gray-900 mb-3">Analytics & Reports</h3>
                <p className="text-gray-600">
                  Get insights into your productivity with detailed reports and visual analytics of your task completion.
                </p>
              </div>

              <div className="text-center p-6 rounded-lg bg-white border border-gray-200 hover:shadow-lg transition-shadow">
                <div className="w-16 h-16 bg-red-100 rounded-full flex items-center justify-center mx-auto mb-4">
                  <Shield className="h-8 w-8 text-red-600" />
                </div>
                <h3 className="text-xl font-semibold text-gray-900 mb-3">Secure & Private</h3>
                <p className="text-gray-600">
                  Your data is protected with enterprise-grade security. We take privacy and security seriously.
                </p>
              </div>

              <div className="text-center p-6 rounded-lg bg-white border border-gray-200 hover:shadow-lg transition-shadow">
                <div className="w-16 h-16 bg-indigo-100 rounded-full flex items-center justify-center mx-auto mb-4">
                  <Zap className="h-8 w-8 text-indigo-600" />
                </div>
                <h3 className="text-xl font-semibold text-gray-900 mb-3">Lightning Fast</h3>
                <p className="text-gray-600">
                  Built with modern technology for blazing-fast performance. No more waiting for pages to load.
                </p>
              </div>
            </div>
          </Container>
        </Section>

        {/* CTA Section */}
        <Section spacing="xl" className="bg-gray-900 text-white">
          <Container className="text-center">
            <div className="max-w-3xl mx-auto">
              <h2 className="text-4xl font-bold mb-4">
                Ready to Transform Your Productivity?
              </h2>
              <p className="text-xl text-gray-300 mb-8">
                Join thousands of users who are already managing their tasks more efficiently with TaskFlow.
              </p>
              <Link href="/signup">
                <Button size="lg" className="text-lg px-8 py-3 bg-white text-gray-900 hover:bg-gray-100">
                  Get Started for Free
                </Button>
              </Link>
              <p className="text-sm text-gray-400 mt-4">
                No credit card required • Free forever for personal use
              </p>
            </div>
          </Container>
        </Section>

        {/* Footer */}
        <Section spacing="md" className="bg-gray-50 border-t border-gray-200">
          <Container>
            <div className="text-center text-gray-600">
              <p>&copy; 2024 TaskFlow. Built with Next.js and modern web technologies.</p>
            </div>
          </Container>
        </Section>
      </Main>
    </div>
  )
}
