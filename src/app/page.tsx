import Container from '@mui/material/Container';
import Typography from '@mui/material/Typography';
import Box from '@mui/material/Box';
import Button from '@mui/material/Button';
import Link from '@mui/material/Link';
import NextLink from 'next/link';

export default function HomePage() {
  return (
    <Container maxWidth="md" sx={{ py: 6 }}>
      <Typography variant="h1" sx={{ mb: 2, fontSize: { xs: '2rem', md: '3rem' } }}>
        Recipe Manager
      </Typography>
      <Typography variant="h5" color="text.secondary" sx={{ mb: 4 }}>
        Senior Fullstack Engineer Interview Test
      </Typography>

      <Box sx={{ mb: 4 }}>
        <Button variant="contained" size="large" component={NextLink} href="/recipes">
          Browse Recipes →
        </Button>
      </Box>

      <Box>
        <Typography variant="body2" color="text.secondary">
          Review the example implementation at{' '}
          <Link component={NextLink} href="/recipes-example">
            /recipes-example
          </Link>
          .
        </Typography>
      </Box>
    </Container>
  );
}
